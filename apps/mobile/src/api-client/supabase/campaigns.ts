/**
 * Campaign Query and Mutation Hooks
 *
 * Handles all campaign-related data fetching and mutations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { getSupabase } from './client';
import { webApi } from '../web-api';
import type { Tables, Enums } from '@/types/database';

// ============================================================================
// Types
// ============================================================================

export type Campaign = Tables<'campaigns'>;
export type CampaignInfluencer = Tables<'campaign_influencers'>;
export type CampaignDate = Tables<'campaign_dates'>;
export type CampaignDeliverable = Tables<'campaign_deliverables'>;
export type DeliverableType = Tables<'deliverable_types'>;
export type Currency = Tables<'currencies'>;
export type Client = Tables<'clients'>;

export type CampaignStatus = Enums<'campaign_status'>;
export type ResponseStatus = Enums<'response_status'>;
export type TimingType = Enums<'timing_type'>;
export type CampaignType = Enums<'campaign_type'>;

export interface CampaignWithDetails extends Campaign {
  clients?: Client | null;
  currencies?: Currency | null;
  campaign_dates?: CampaignDate[];
  campaign_deliverables?: (CampaignDeliverable & {
    deliverable_types?: DeliverableType;
  })[];
}

export interface InfluencerCampaign extends CampaignInfluencer {
  campaigns: CampaignWithDetails;
}

export interface CampaignDetailForInfluencer extends CampaignWithDetails {
  campaign_influencer: CampaignInfluencer;
}

// ============================================================================
// Query Keys
// ============================================================================

export const campaignQueryKeys = {
  all: ['campaigns'] as const,
  lists: () => [...campaignQueryKeys.all, 'list'] as const,
  list: (filters: { status?: string; role?: string }) =>
    [...campaignQueryKeys.lists(), filters] as const,
  details: () => [...campaignQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...campaignQueryKeys.details(), id] as const,
  influencer: (influencerId: string) =>
    [...campaignQueryKeys.all, 'influencer', influencerId] as const,
  client: (clientId: string) =>
    [...campaignQueryKeys.all, 'client', clientId] as const,
};

// ============================================================================
// Query Hooks
// ============================================================================

/**
 * Get campaigns for an influencer
 */
export function useInfluencerCampaigns(influencerId: string | null) {
  return useQuery({
    queryKey: campaignQueryKeys.influencer(influencerId || ''),
    queryFn: async () => {
      if (!influencerId) return [];

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('campaign_influencers')
        .select(
          `
          *,
          campaigns (
            *,
            clients (*),
            currencies (*),
            campaign_dates (*),
            campaign_deliverables (
              *,
              deliverable_types (*)
            )
          )
        `,
        )
        .eq('influencer_id', influencerId)
        .not('campaigns.status', 'eq', 'draft')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as InfluencerCampaign[];
    },
    enabled: !!influencerId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Get campaigns for a client (by client_id)
 */
export function useClientCampaigns(clientId: string | null) {
  return useQuery({
    queryKey: campaignQueryKeys.client(clientId || ''),
    queryFn: async () => {
      if (!clientId) return [];

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('campaigns')
        .select(
          `
          *,
          clients (*),
          currencies (*),
          campaign_dates (*),
          campaign_deliverables (
            *,
            deliverable_types (*)
          )
        `,
        )
        .eq('client_id', clientId)
        .not('status', 'eq', 'draft')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CampaignWithDetails[];
    },
    enabled: !!clientId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Get all campaigns (for admin/employee - read only)
 */
export function useAllCampaigns(filters?: { status?: CampaignStatus }) {
  return useQuery({
    queryKey: campaignQueryKeys.list({ status: filters?.status }),
    queryFn: async () => {
      const supabase = getSupabase();
      let query = supabase
        .from('campaigns')
        .select(
          `
          *,
          clients (*),
          currencies (*)
        `,
        )
        .not('status', 'eq', 'draft')
        .order('created_at', { ascending: false });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as CampaignWithDetails[];
    },
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Get campaign detail for influencer (includes their campaign_influencer record)
 */
export function useCampaignDetailForInfluencer(
  campaignId: string | null,
  influencerId: string | null,
) {
  return useQuery({
    queryKey: [...campaignQueryKeys.detail(campaignId || ''), 'influencer', influencerId],
    queryFn: async () => {
      if (!campaignId || !influencerId) return null;

      const supabase = getSupabase();

      // Fetch campaign with all details
      // Use .limit(1) instead of .single() to avoid 300 status when multiple RLS policies match
      const { data: campaigns, error: campaignError } = await supabase
        .from('campaigns')
        .select(
          `
          *,
          clients (*),
          currencies (*),
          campaign_dates (*),
          campaign_deliverables (
            *,
            deliverable_types (*)
          )
        `,
        )
        .eq('id', campaignId)
        .limit(1);

      if (campaignError) throw campaignError;
      const campaign = campaigns?.[0];
      if (!campaign) throw new Error('Campaign not found');

      // Fetch the influencer's record for this campaign
      const { data: campaignInfluencer, error: ciError } = await supabase
        .from('campaign_influencers')
        .select('*')
        .eq('campaign_id', campaignId)
        .eq('influencer_id', influencerId)
        .single();

      if (ciError) throw ciError;

      return {
        ...campaign,
        campaign_influencer: campaignInfluencer,
      } as CampaignDetailForInfluencer;
    },
    enabled: !!campaignId && !!influencerId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Get campaign detail for client (includes influencer response statuses)
 */
export function useCampaignDetailForClient(campaignId: string | null) {
  return useQuery({
    queryKey: [...campaignQueryKeys.detail(campaignId || ''), 'client'],
    queryFn: async () => {
      if (!campaignId) return null;

      const supabase = getSupabase();

      // Use .limit(1) instead of .single() to avoid 300 status when multiple RLS policies match
      const { data, error } = await supabase
        .from('campaigns')
        .select(
          `
          *,
          clients (*),
          currencies (*),
          campaign_dates (*),
          campaign_deliverables (
            *,
            deliverable_types (*)
          ),
          campaign_influencers (
            id,
            status,
            response_date,
            influencer_id,
            influencers (
              id,
              full_name,
              profile_photo_url
            )
          )
        `,
        )
        .eq('id', campaignId)
        .limit(1);

      if (error) throw error;
      return data?.[0] || null;
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Get campaign detail for admin/employee (full details, read-only)
 */
export function useCampaignDetailForAdmin(campaignId: string | null) {
  console.log('[useCampaignDetailForAdmin] Called with campaignId:', campaignId);
  
  return useQuery({
    queryKey: [...campaignQueryKeys.detail(campaignId || ''), 'admin'],
    queryFn: async () => {
      console.log('[useCampaignDetailForAdmin] queryFn executing for:', campaignId);
      
      if (!campaignId) {
        console.log('[useCampaignDetailForAdmin] No campaignId, returning null');
        return null;
      }

      const supabase = getSupabase();

      // Use .limit(1) instead of .single() to avoid 300 status when multiple RLS policies match
      console.log('[useCampaignDetailForAdmin] Fetching campaign from Supabase...');
      const { data, error } = await supabase
        .from('campaigns')
        .select(
          `
          *,
          clients (*),
          currencies (*),
          campaign_dates (*),
          campaign_deliverables (
            *,
            deliverable_types (*)
          ),
          campaign_influencers (
            *,
            influencers (
              id,
              full_name,
              profile_photo_url,
              instagram_handle,
              tiktok_handle
            ),
            proposal_negotiations!proposal_negotiations_campaign_influencer_id_fkey (
              id,
              status,
              message_count
            )
          )
        `,
        )
        .eq('id', campaignId)
        .limit(1);

      console.log('[useCampaignDetailForAdmin] Supabase response:', { 
        hasData: !!data, 
        dataLength: data?.length,
        error: error?.message || null,
        errorCode: error?.code || null,
        firstItem: data?.[0] ? { id: data[0].id, name: data[0].name } : null
      });

      if (error) {
        console.error('[useCampaignDetailForAdmin] Error:', error);
        throw error;
      }
      
      const result = data?.[0] || null;
      console.log('[useCampaignDetailForAdmin] Returning:', result ? { id: result.id, name: result.name } : null);
      return result;
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 5,
  });
}

// ============================================================================
// Mutation Hooks (using Web API)
// ============================================================================

interface RespondToCampaignParams {
  campaignInfluencerId: string;
  response: 'accept' | 'decline' | 'propose';
  selectedDateOptionId?: string;
  declineReason?: string;
  proposalNotes?: string;
  proposedAmount?: number;
}

/**
 * Respond to a campaign invitation (accept/decline)
 */
export function useRespondToCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: RespondToCampaignParams) => {
      const response = await webApi.post('/api/influencer/respond', {
        campaignInfluencerId: params.campaignInfluencerId,
        action: params.response,
        selectedDateOptionId: params.selectedDateOptionId,
        declineReason: params.declineReason,
        proposedNotes: params.proposalNotes,
        proposedAmount: params.proposedAmount,
      });

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: () => {
      // Invalidate campaign queries to refresh data
      queryClient.invalidateQueries({ queryKey: campaignQueryKeys.all });
    },
  });
}

interface ProposeChangesParams {
  campaignInfluencerId: string;
  proposedDate?: string;
  proposedNotes?: string;
  proposedCompensation?: number;
  proposedDeliverables?: unknown;
}

/**
 * Propose changes to a campaign (start negotiation)
 */
export function useProposeChanges() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: ProposeChangesParams) => {
      const response = await webApi.post('/api/negotiations/influencer-reply', {
        campaignInfluencerId: params.campaignInfluencerId,
        proposedDate: params.proposedDate,
        proposedNotes: params.proposedNotes,
        proposedCompensation: params.proposedCompensation,
        proposedDeliverables: params.proposedDeliverables,
        action: 'propose',
      });

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignQueryKeys.all });
    },
  });
}

/**
 * Accept current terms after negotiation
 */
export function useAcceptCurrentTerms() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campaignInfluencerId: string) => {
      const response = await webApi.post('/api/negotiations/influencer-reply', {
        campaignInfluencerId,
        action: 'accept',
      });

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignQueryKeys.all });
    },
  });
}

// ============================================================================
// Helper Hooks
// ============================================================================

/**
 * Get pending campaigns count for influencer
 */
export function usePendingCampaignsCount(influencerId: string | null) {
  const { data: campaigns } = useInfluencerCampaigns(influencerId);

  const pendingCount =
    campaigns?.filter(
      (c) =>
        c.status === 'pending' &&
        c.campaigns?.status === 'in_progress' &&
        c.invitation_sent_at,
    ).length || 0;

  return pendingCount;
}

/**
 * Get campaigns grouped by status for influencer
 */
export function useInfluencerCampaignsByStatus(influencerId: string | null) {
  const { data: campaigns, ...rest } = useInfluencerCampaigns(influencerId);

  const grouped = {
    pending: campaigns?.filter((c) => c.status === 'pending') || [],
    accepted: campaigns?.filter((c) => c.status === 'accepted') || [],
    declined: campaigns?.filter((c) => c.status === 'declined') || [],
    proposed: campaigns?.filter((c) => c.status === 'proposed') || [],
  };

  return { grouped, campaigns, ...rest };
}
