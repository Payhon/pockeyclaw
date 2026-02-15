package main

import (
	"context"
	"net/http"
	"net/url"
	"os"
	"strings"
	"testing"
	"time"
)

func TestMemoryStorePairRequestFlow(t *testing.T) {
	store := newMemoryStore()
	req, err := store.CreatePairRequest(nil, "user-1")
	if err != nil {
		t.Fatalf("CreatePairRequest failed: %v", err)
	}
	if req.UserID != "user-1" {
		t.Fatalf("unexpected user id: %s", req.UserID)
	}

	consumed, ok, err := store.ConsumePairRequest(nil, req.Code)
	if err != nil {
		t.Fatalf("ConsumePairRequest failed: %v", err)
	}
	if !ok {
		t.Fatalf("expected pair request to be consumed")
	}
	if consumed.Code != req.Code {
		t.Fatalf("expected code %s, got %s", req.Code, consumed.Code)
	}

	_, ok, err = store.ConsumePairRequest(nil, req.Code)
	if err != nil {
		t.Fatalf("ConsumePairRequest second call failed: %v", err)
	}
	if ok {
		t.Fatalf("expected pair request to be single-use")
	}
}

func TestMemoryStorePairRequestExpired(t *testing.T) {
	store := newMemoryStore()
	req, err := store.CreatePairRequest(nil, "user-1")
	if err != nil {
		t.Fatalf("CreatePairRequest failed: %v", err)
	}

	store.mu.Lock()
	expired := store.pairRequests[req.Code]
	expired.ExpiresAt = time.Now().UTC().Add(-1 * time.Minute)
	store.pairRequests[req.Code] = expired
	store.mu.Unlock()

	_, ok, err := store.ConsumePairRequest(nil, req.Code)
	if err != nil {
		t.Fatalf("ConsumePairRequest failed: %v", err)
	}
	if ok {
		t.Fatalf("expected expired pair request to be rejected")
	}
}

func TestMemoryStoreListDevices(t *testing.T) {
	store := newMemoryStore()
	now := time.Now().UTC()
	_, _ = store.CreateDevice(nil, device{
		ID:        "dev-1",
		UserID:    "user-1",
		Name:      "My Mac",
		Platform:  "macos",
		Online:    true,
		LastSeen:  now,
		CreatedAt: now,
	})
	_, _ = store.CreateDevice(nil, device{
		ID:        "dev-2",
		UserID:    "user-2",
		Name:      "Other",
		Platform:  "linux",
		Online:    false,
		LastSeen:  now,
		CreatedAt: now,
	})

	devices, err := store.ListDevices(nil, "user-1")
	if err != nil {
		t.Fatalf("ListDevices failed: %v", err)
	}
	if len(devices) != 1 {
		t.Fatalf("expected 1 device, got %d", len(devices))
	}
	if devices[0].ID != "dev-1" {
		t.Fatalf("unexpected device id: %s", devices[0].ID)
	}
}

func TestMemoryStoreUpdateDeviceStatus(t *testing.T) {
	store := newMemoryStore()
	now := time.Now().UTC().Add(-5 * time.Minute)
	_, _ = store.CreateDevice(nil, device{
		ID:        "dev-1",
		UserID:    "user-1",
		Name:      "My Mac",
		Platform:  "macos",
		Online:    false,
		LastSeen:  now,
		CreatedAt: now,
	})

	updated, err := store.UpdateDeviceStatus(nil, "dev-1", true)
	if err != nil {
		t.Fatalf("UpdateDeviceStatus failed: %v", err)
	}
	if !updated.Online {
		t.Fatalf("expected device to be online")
	}
	if !updated.LastSeen.After(now) {
		t.Fatalf("expected last_seen to be updated")
	}
}

func TestSupabaseStorePairingFlow(t *testing.T) {
	baseURL := strings.TrimSpace(os.Getenv("SUPABASE_URL"))
	apiKey := strings.TrimSpace(os.Getenv("SUPABASE_SERVICE_ROLE_KEY"))
	if apiKey == "" {
		apiKey = strings.TrimSpace(os.Getenv("SUPABASE_SECRET_KEY"))
	}
	if baseURL == "" || apiKey == "" {
		t.Skip("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY not set")
	}

	store := newSupabaseStore(baseURL, apiKey)
	ctx := context.Background()
	userID := "9c7b1c80-1f80-4e41-9c86-7a651c01fb44"

	req, err := store.CreatePairRequest(ctx, userID)
	if err != nil {
		t.Fatalf("CreatePairRequest failed: %v", err)
	}

	consumed, ok, err := store.ConsumePairRequest(ctx, req.Code)
	if err != nil {
		t.Fatalf("ConsumePairRequest failed: %v", err)
	}
	if !ok {
		t.Fatalf("expected pair request to be consumed")
	}
	if consumed.UserID != userID {
		t.Fatalf("unexpected user id: %s", consumed.UserID)
	}

	now := time.Now().UTC()
	deviceID := randID("dev")
	created, err := store.CreateDevice(ctx, device{
		ID:        deviceID,
		UserID:    userID,
		Name:      "Test Device",
		Platform:  "macos",
		Online:    true,
		LastSeen:  now,
		CreatedAt: now,
	})
	if err != nil {
		t.Fatalf("CreateDevice failed: %v", err)
	}
	t.Cleanup(func() {
		_ = deleteDeviceByID(ctx, store, created.ID)
	})

	devices, err := store.ListDevices(ctx, userID)
	if err != nil {
		t.Fatalf("ListDevices failed: %v", err)
	}
	found := false
	for _, d := range devices {
		if d.ID == created.ID {
			found = true
			break
		}
	}
	if !found {
		t.Fatalf("expected device %s in list", created.ID)
	}
}

func deleteDeviceByID(ctx context.Context, store *supabaseStore, deviceID string) error {
	query := url.Values{}
	query.Set("id", "eq."+deviceID)
	return store.doJSON(ctx, http.MethodDelete, "devices", query, nil, "", nil)
}
