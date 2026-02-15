package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"
)

type pairRequest struct {
	ID        string    `json:"id"`
	UserID    string    `json:"userId"`
	Code      string    `json:"code"`
	ExpiresAt time.Time `json:"expiresAt"`
}

type device struct {
	ID        string    `json:"id"`
	UserID    string    `json:"userId"`
	Name      string    `json:"name"`
	Platform  string    `json:"platform"`
	Online    bool      `json:"online"`
	LastSeen  time.Time `json:"lastSeenAt"`
	CreatedAt time.Time `json:"createdAt"`
}

type store interface {
	CreatePairRequest(ctx context.Context, userID string) (pairRequest, error)
	ConsumePairRequest(ctx context.Context, code string) (pairRequest, bool, error)
	CreateDevice(ctx context.Context, d device) (device, error)
	ListDevices(ctx context.Context, userID string) ([]device, error)
	UpdateDeviceStatus(ctx context.Context, deviceID string, online bool) (device, error)
}

type memoryStore struct {
	mu           sync.Mutex
	pairRequests map[string]pairRequest
	devices      map[string]device
}

func newMemoryStore() *memoryStore {
	return &memoryStore{
		pairRequests: map[string]pairRequest{},
		devices:      map[string]device{},
	}
}

func (m *memoryStore) CreatePairRequest(_ context.Context, userID string) (pairRequest, error) {
	req := pairRequest{
		ID:        randID("pair"),
		UserID:    userID,
		Code:      randID("code")[5:11],
		ExpiresAt: time.Now().UTC().Add(10 * time.Minute),
	}
	m.mu.Lock()
	m.pairRequests[req.Code] = req
	m.mu.Unlock()
	return req, nil
}

func (m *memoryStore) ConsumePairRequest(_ context.Context, code string) (pairRequest, bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	req, ok := m.pairRequests[code]
	if !ok || time.Now().UTC().After(req.ExpiresAt) {
		if ok {
			delete(m.pairRequests, code)
		}
		return pairRequest{}, false, nil
	}
	delete(m.pairRequests, code)
	return req, true, nil
}

func (m *memoryStore) CreateDevice(_ context.Context, d device) (device, error) {
	m.mu.Lock()
	m.devices[d.ID] = d
	m.mu.Unlock()
	return d, nil
}

func (m *memoryStore) ListDevices(_ context.Context, userID string) ([]device, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	out := make([]device, 0)
	for _, d := range m.devices {
		if d.UserID == userID {
			out = append(out, d)
		}
	}
	return out, nil
}

func (m *memoryStore) UpdateDeviceStatus(_ context.Context, deviceID string, online bool) (device, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	existing, ok := m.devices[deviceID]
	if !ok {
		return device{}, errDeviceNotFound
	}
	existing.Online = online
	existing.LastSeen = time.Now().UTC()
	m.devices[deviceID] = existing
	return existing, nil
}

type pairRequestRow struct {
	ID        string    `json:"id"`
	UserID    string    `json:"user_id"`
	Code      string    `json:"code"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}

type deviceRow struct {
	ID         string    `json:"id"`
	UserID     string    `json:"user_id"`
	Name       string    `json:"name"`
	Platform   string    `json:"platform"`
	Online     bool      `json:"online"`
	LastSeenAt time.Time `json:"last_seen_at"`
	CreatedAt  time.Time `json:"created_at"`
}

type supabaseStore struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
}

func newSupabaseStore(baseURL, apiKey string) *supabaseStore {
	return &supabaseStore{
		baseURL:    strings.TrimRight(baseURL, "/") + "/rest/v1",
		apiKey:     apiKey,
		httpClient: &http.Client{Timeout: 10 * time.Second},
	}
}

func (s *supabaseStore) CreatePairRequest(ctx context.Context, userID string) (pairRequest, error) {
	for i := 0; i < 3; i++ {
		req := pairRequest{
			ID:        randID("pair"),
			UserID:    userID,
			Code:      randID("code")[5:11],
			ExpiresAt: time.Now().UTC().Add(10 * time.Minute),
		}
		row := pairRequestRow{
			ID:        req.ID,
			UserID:    req.UserID,
			Code:      req.Code,
			ExpiresAt: req.ExpiresAt,
			CreatedAt: time.Now().UTC(),
		}
		var rows []pairRequestRow
		err := s.doJSON(ctx, http.MethodPost, "pair_requests", nil, row, "return=representation", &rows)
		if err == nil {
			if len(rows) == 0 {
				return pairRequest{}, errors.New("supabase returned empty pair request")
			}
			return rowToPairRequest(rows[0]), nil
		}
		if !isConflict(err) {
			return pairRequest{}, err
		}
	}
	return pairRequest{}, errors.New("unable to allocate unique pair code")
}

func (s *supabaseStore) ConsumePairRequest(ctx context.Context, code string) (pairRequest, bool, error) {
	query := url.Values{}
	query.Set("code", "eq."+code)
	query.Set("select", "*")
	var rows []pairRequestRow
	if err := s.doJSON(ctx, http.MethodGet, "pair_requests", query, nil, "", &rows); err != nil {
		return pairRequest{}, false, err
	}
	if len(rows) == 0 {
		return pairRequest{}, false, nil
	}
	row := rows[0]
	if time.Now().UTC().After(row.ExpiresAt) {
		_ = s.deletePairRequest(ctx, code)
		return pairRequest{}, false, nil
	}
	if err := s.deletePairRequest(ctx, code); err != nil {
		return pairRequest{}, false, err
	}
	return rowToPairRequest(row), true, nil
}

func (s *supabaseStore) CreateDevice(ctx context.Context, d device) (device, error) {
	row := deviceRow{
		ID:         d.ID,
		UserID:     d.UserID,
		Name:       d.Name,
		Platform:   d.Platform,
		Online:     d.Online,
		LastSeenAt: d.LastSeen,
		CreatedAt:  d.CreatedAt,
	}
	var rows []deviceRow
	if err := s.doJSON(ctx, http.MethodPost, "devices", nil, row, "return=representation", &rows); err != nil {
		return device{}, err
	}
	if len(rows) == 0 {
		return device{}, errors.New("supabase returned empty device")
	}
	return rowToDevice(rows[0]), nil
}

func (s *supabaseStore) ListDevices(ctx context.Context, userID string) ([]device, error) {
	query := url.Values{}
	query.Set("user_id", "eq."+userID)
	query.Set("select", "*")
	var rows []deviceRow
	if err := s.doJSON(ctx, http.MethodGet, "devices", query, nil, "", &rows); err != nil {
		return nil, err
	}
	out := make([]device, 0, len(rows))
	for _, row := range rows {
		out = append(out, rowToDevice(row))
	}
	return out, nil
}

func (s *supabaseStore) UpdateDeviceStatus(ctx context.Context, deviceID string, online bool) (device, error) {
	query := url.Values{}
	query.Set("id", "eq."+deviceID)
	payload := map[string]any{
		"online":       online,
		"last_seen_at": time.Now().UTC(),
	}
	var rows []deviceRow
	if err := s.doJSON(ctx, http.MethodPatch, "devices", query, payload, "return=representation", &rows); err != nil {
		return device{}, err
	}
	if len(rows) == 0 {
		return device{}, errDeviceNotFound
	}
	return rowToDevice(rows[0]), nil
}

func (s *supabaseStore) deletePairRequest(ctx context.Context, code string) error {
	query := url.Values{}
	query.Set("code", "eq."+code)
	return s.doJSON(ctx, http.MethodDelete, "pair_requests", query, nil, "", nil)
}

func (s *supabaseStore) doJSON(
	ctx context.Context,
	method string,
	path string,
	query url.Values,
	payload any,
	prefer string,
	out any,
) error {
	endpoint := s.baseURL + "/" + path
	if query != nil && len(query) > 0 {
		endpoint += "?" + query.Encode()
	}
	var body io.Reader
	if payload != nil {
		data, err := json.Marshal(payload)
		if err != nil {
			return fmt.Errorf("encode payload: %w", err)
		}
		body = strings.NewReader(string(data))
	}
	req, err := http.NewRequestWithContext(ctx, method, endpoint, body)
	if err != nil {
		return fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("apikey", s.apiKey)
	req.Header.Set("Authorization", "Bearer "+s.apiKey)
	req.Header.Set("Accept", "application/json")
	if payload != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if prefer != "" {
		req.Header.Set("Prefer", prefer)
	}
	resp, err := s.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("supabase request failed: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode >= 300 {
		data, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("supabase %s %s: status %d: %s", method, path, resp.StatusCode, strings.TrimSpace(string(data)))
	}
	if out == nil {
		return nil
	}
	if err := json.NewDecoder(resp.Body).Decode(out); err != nil {
		return fmt.Errorf("decode response: %w", err)
	}
	return nil
}

func rowToPairRequest(row pairRequestRow) pairRequest {
	return pairRequest{
		ID:        row.ID,
		UserID:    row.UserID,
		Code:      row.Code,
		ExpiresAt: row.ExpiresAt,
	}
}

func rowToDevice(row deviceRow) device {
	return device{
		ID:        row.ID,
		UserID:    row.UserID,
		Name:      row.Name,
		Platform:  row.Platform,
		Online:    row.Online,
		LastSeen:  row.LastSeenAt,
		CreatedAt: row.CreatedAt,
	}
}

func isConflict(err error) bool {
	return strings.Contains(err.Error(), "status 409")
}

var errDeviceNotFound = errors.New("device not found")

func newStore() store {
	baseURL := strings.TrimSpace(os.Getenv("SUPABASE_URL"))
	apiKey := strings.TrimSpace(os.Getenv("SUPABASE_SERVICE_ROLE_KEY"))
	if apiKey == "" {
		apiKey = strings.TrimSpace(os.Getenv("SUPABASE_SECRET_KEY"))
	}
	if baseURL != "" && apiKey != "" {
		log.Print("server-core persistence: supabase")
		return newSupabaseStore(baseURL, apiKey)
	}
	log.Print("server-core persistence: memory (set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)")
	return newMemoryStore()
}

func randID(prefix string) string {
	b := make([]byte, 8)
	if _, err := rand.Read(b); err != nil {
		return prefix + "-fallback"
	}
	return prefix + "-" + hex.EncodeToString(b)
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func main() {
	store := newStore()

	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})
	mux.HandleFunc("/v1/auth/session", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method_not_allowed"})
			return
		}
		var payload struct {
			UserID string `json:"userId"`
			Email  string `json:"email"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_json"})
			return
		}
		if payload.UserID == "" {
			payload.UserID = randID("usr")
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"userId": payload.UserID,
			"email":  payload.Email,
			"token":  randID("sess"),
		})
	})
	mux.HandleFunc("/v1/devices/pair/request", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method_not_allowed"})
			return
		}
		var payload struct {
			UserID string `json:"userId"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_json"})
			return
		}
		if payload.UserID == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "missing_userId"})
			return
		}
		req, err := store.CreatePairRequest(r.Context(), payload.UserID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "pair_request_failed"})
			return
		}
		writeJSON(w, http.StatusOK, req)
	})
	mux.HandleFunc("/v1/devices/pair/confirm", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method_not_allowed"})
			return
		}
		var payload struct {
			Code     string `json:"code"`
			DeviceID string `json:"deviceId"`
			Name     string `json:"name"`
			Platform string `json:"platform"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_json"})
			return
		}
		req, ok, err := store.ConsumePairRequest(r.Context(), payload.Code)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "pair_confirm_failed"})
			return
		}
		if !ok {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_or_expired_code"})
			return
		}
		if payload.DeviceID == "" {
			payload.DeviceID = randID("dev")
		}
		if payload.Name == "" {
			payload.Name = "My PC"
		}
		if payload.Platform == "" {
			payload.Platform = "macos"
		}
		now := time.Now().UTC()
		d := device{
			ID:        payload.DeviceID,
			UserID:    req.UserID,
			Name:      payload.Name,
			Platform:  payload.Platform,
			Online:    true,
			LastSeen:  now,
			CreatedAt: now,
		}
		created, err := store.CreateDevice(r.Context(), d)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "device_create_failed"})
			return
		}
		writeJSON(w, http.StatusOK, created)
	})
	mux.HandleFunc("/v1/devices", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method_not_allowed"})
			return
		}
		userID := r.URL.Query().Get("userId")
		if userID == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "missing_userId"})
			return
		}
		devices, err := store.ListDevices(r.Context(), userID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "device_list_failed"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"devices": devices})
	})
	mux.HandleFunc("/v1/devices/heartbeat", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method_not_allowed"})
			return
		}
		var payload struct {
			DeviceID string `json:"deviceId"`
			Online   *bool  `json:"online"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_json"})
			return
		}
		if payload.DeviceID == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "missing_deviceId"})
			return
		}
		online := true
		if payload.Online != nil {
			online = *payload.Online
		}
		updated, err := store.UpdateDeviceStatus(r.Context(), payload.DeviceID, online)
		if err != nil {
			if errors.Is(err, errDeviceNotFound) {
				writeJSON(w, http.StatusNotFound, map[string]string{"error": "device_not_found"})
				return
			}
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "device_update_failed"})
			return
		}
		writeJSON(w, http.StatusOK, updated)
	})

	addr := os.Getenv("PORT")
	if addr == "" {
		addr = "8080"
	}

	log.Printf("server-core listening on :%s", addr)
	if err := http.ListenAndServe(":"+addr, mux); err != nil {
		log.Fatal(err)
	}
}
