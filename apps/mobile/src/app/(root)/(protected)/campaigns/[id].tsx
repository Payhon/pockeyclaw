/**
 * Campaign Detail Screen
 *
 * Enhanced campaign details with:
 * - Branded header integrated with status bar
 * - Campaign header with status and shadows
 * - Enhanced detail cards with compact spacing
 * - Deliverables with compensation
 * - Response actions (Accept/Decline/Propose)
 * - Negotiation thread if active
 * - Staggered entrance animations
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
  StatusBar,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { Text, View } from '@/components/ui';
import { AlarmClock, ArrowRight, Calendar, CreditCard, FileText, Megaphone, Note, Pin, Upload as UploadIcon } from '@/components/ui/icons';
import { OfflineBanner } from '@/components/ui/extras/offline-banner';
import { ConfirmationDialog } from '@/components/ui/extras/confirmation-dialog';
import { NegotiationMessage } from '@/components/data/negotiation-message';
import { useNetworkStatus } from '@/lib/hooks/use-network-status';
import { useUserRole } from '@/lib/hooks/use-user-role';
import { triggerHaptic } from '@/lib/haptics';
import {
  useCampaignDetailForInfluencer,
  useRespondToCampaign,
  useNegotiationByCampaignInfluencer,
  useNegotiationMessagesWithRealtime,
  useSendNegotiationMessage,
  useAcceptNegotiation,
} from '@/api-client/supabase';

function getStatusConfig(status: string) {
  const configs: Record<string, { bg: string; text: string; label: string }> = {
    pending: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600', label: 'Pending Response' },
    accepted: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600', label: 'Accepted' },
    declined: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600', label: 'Declined' },
    completed: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600', label: 'Completed' },
    proposed: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600', label: 'Negotiating' },
  };
  return configs[status] || { bg: 'bg-neutral-100', text: 'text-neutral-600', label: status };
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function CampaignDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isOffline } = useNetworkStatus();
  const { influencerId } = useUserRole();

  const [showDeclineReason, setShowDeclineReason] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalNotes, setProposalNotes] = useState('');
  const [proposedAmount, setProposedAmount] = useState('');
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [showAcceptTermsDialog, setShowAcceptTermsDialog] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const negotiationSectionY = useRef<number>(0);

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(20);

  useEffect(() => {
    headerOpacity.value = withDelay(50, withTiming(1, { duration: 400 }));
    headerTranslateY.value = withDelay(50, withSpring(0, { damping: 20 }));
    contentOpacity.value = withDelay(150, withTiming(1, { duration: 400 }));
    contentTranslateY.value = withDelay(150, withSpring(0, { damping: 20 }));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  // Fetch campaign detail
  const { data: campaignDetail, isLoading, refetch, isRefetching } = 
    useCampaignDetailForInfluencer(id || null, influencerId);

  // Extract campaign data (hook returns flat campaign object with campaign_influencer nested)
  const campaign = campaignDetail;
  const campaignInfluencer = campaignDetail?.campaign_influencer;
  const campaignInfluencerId = campaignInfluencer?.id || null;
  const status = campaignInfluencer?.status || 'pending';
  const statusConfig = getStatusConfig(status);

  // Fetch negotiation if exists
  const {
    data: negotiation,
    isLoading: negotiationLoading,
    error: negotiationError,
  } = useNegotiationByCampaignInfluencer(campaignInfluencerId);
  const { data: negotiationMessages, isLoading: negotiationMessagesLoading } =
    useNegotiationMessagesWithRealtime(negotiation?.id ?? null);

  // [DEBUG] Negotiation data flow - remove after fix validated
  useEffect(() => {
    if (!campaign?.name) return;
    console.log('[CampaignDetail:Negotiation]', {
      campaignId: id,
      campaignName: campaign.name,
      influencerId: influencerId ?? null,
      campaignInfluencerId: campaignInfluencerId ?? null,
      status,
      isNegotiating: status === 'proposed' || !!negotiation,
      negotiationId: negotiation?.id ?? null,
      negotiationLoading,
      negotiationError: negotiationError?.message ?? null,
      negotiationMessagesCount: negotiationMessages?.length ?? 0,
      negotiationMessagesLoading,
      branch:
        negotiationMessagesLoading
          ? 'loading'
          : !negotiationMessages || negotiationMessages.length === 0
            ? 'empty'
            : 'messages',
    });
  }, [
    id,
    campaign?.name,
    influencerId,
    campaignInfluencerId,
    status,
    negotiation?.id,
    negotiationLoading,
    negotiationError,
    negotiationMessages?.length,
    negotiationMessagesLoading,
  ]);

  // Mutations
  const respondToCampaign = useRespondToCampaign();
  const sendNegotiationMessage = useSendNegotiationMessage();
  const acceptNegotiation = useAcceptNegotiation();

  const handleAccept = useCallback(() => {
    triggerHaptic('light');
    setShowAcceptDialog(true);
  }, []);

  const confirmAccept = useCallback(async () => {
    if (!campaignInfluencerId) return;
    try {
      console.log('[CampaignDetail] Accepting campaign:', { campaignInfluencerId });
      await respondToCampaign.mutateAsync({
        campaignInfluencerId,
        response: 'accept',
      });
      triggerHaptic('success');
      refetch();
    } catch (error) {
      triggerHaptic('error');
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[CampaignDetail] Accept failed:', errorMsg);
      Alert.alert('Error', `Failed to accept campaign: ${errorMsg}`);
    }
  }, [campaignInfluencerId, respondToCampaign, refetch]);

  const handleDecline = useCallback(() => {
    triggerHaptic('light');
    if (!showDeclineReason) {
      setShowDeclineReason(true);
      return;
    }
    setShowDeclineDialog(true);
  }, [showDeclineReason]);

  const confirmDecline = useCallback(async () => {
    if (!campaignInfluencerId) return;
    try {
      await respondToCampaign.mutateAsync({
        campaignInfluencerId,
        response: 'decline',
        declineReason: declineReason || undefined,
      });
      triggerHaptic('success');
      setShowDeclineReason(false);
      setDeclineReason('');
      router.back();
    } catch (error) {
      triggerHaptic('error');
      Alert.alert('Error', 'Failed to decline campaign. Please try again.');
    }
  }, [campaignInfluencerId, declineReason, respondToCampaign, router]);

  const isProposalSubmitting =
    respondToCampaign.isPending || sendNegotiationMessage.isPending;

  const handleSubmitProposal = useCallback(async () => {
    if (!negotiation?.id && !campaignInfluencerId) return;
    if (respondToCampaign.isPending || sendNegotiationMessage.isPending) return;

    try {
      if (negotiation?.id) {
        // Counter-propose on existing negotiation
        await sendNegotiationMessage.mutateAsync({
          negotiationId: negotiation.id,
          message: proposalNotes,
          proposedAmount: proposedAmount ? parseFloat(proposedAmount) : undefined,
        });
      } else {
        // Create new proposal via respond API
        await respondToCampaign.mutateAsync({
          campaignInfluencerId: campaignInfluencerId!,
          response: 'propose',
          proposalNotes,
          proposedAmount: proposedAmount ? parseFloat(proposedAmount) : undefined,
        });
      }
      setShowProposalForm(false);
      setProposalNotes('');
      setProposedAmount('');
      refetch();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit proposal. Please try again.');
    }
  }, [negotiation, campaignInfluencerId, proposalNotes, proposedAmount, sendNegotiationMessage, respondToCampaign, refetch]);

  const handleAcceptTerms = useCallback(() => {
    if (!negotiation?.id) return;
    triggerHaptic('light');
    setShowAcceptTermsDialog(true);
  }, [negotiation]);

  const confirmAcceptTerms = useCallback(async () => {
    if (!negotiation?.id) return;
    try {
      await acceptNegotiation.mutateAsync({ negotiationId: negotiation.id });
      triggerHaptic('success');
      refetch();
    } catch (error) {
      triggerHaptic('error');
      Alert.alert('Error', 'Failed to accept terms. Please try again.');
    }
  }, [negotiation, acceptNegotiation, refetch]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0F1D47]">
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar barStyle="light-content" backgroundColor="#0F1D47" translucent />
        <View 
          className="bg-[#0F1D47]"
          style={{ paddingTop: insets.top }}
        >
          <View className="flex-row items-center px-5 pb-4 pt-3">
            <Pressable 
              onPress={() => router.back()}
              className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-white/10 active:bg-white/20"
            >
              <ArrowRight color="#FFFFFF" size={20} style={{ transform: [{ rotate: '180deg' }] }} />
            </Pressable>
            <Text className="text-xl font-bold text-white">Campaign</Text>
          </View>
        </View>
        <View className="flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-900">
          <ActivityIndicator size="large" color="#5CBFDC" />
        </View>
      </View>
    );
  }

  if (!campaign) {
    return (
      <View className="flex-1 bg-[#0F1D47]">
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar barStyle="light-content" backgroundColor="#0F1D47" translucent />
        <View 
          className="bg-[#0F1D47]"
          style={{ paddingTop: insets.top }}
        >
          <View className="flex-row items-center px-5 pb-4 pt-3">
            <Pressable 
              onPress={() => router.back()}
              className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-white/10 active:bg-white/20"
            >
              <ArrowRight color="#FFFFFF" size={20} style={{ transform: [{ rotate: '180deg' }] }} />
            </Pressable>
            <Text className="text-xl font-bold text-white">Campaign</Text>
          </View>
        </View>
        <View className="flex-1 items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-900">
          <Text className="text-lg font-semibold dark:text-white">Campaign Not Found</Text>
          <Text className="mt-2 text-center text-neutral-500">
            This campaign may have been removed or you don't have access to it.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4 rounded-xl bg-[#0F1D47] px-6 py-3"
          >
            <Text className="font-medium text-white">Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const isPending = status === 'pending';
  const isAccepted = status === 'accepted';
  const isNegotiating = status === 'proposed' || !!negotiation;
  const isNegotiationResolved =
    negotiation?.status === 'accepted' || negotiation?.status === 'rejected';
  const showNegotiationActions =
    status === 'proposed' &&
    !!negotiation &&
    !isNegotiationResolved &&
    !showProposalForm;
  
  // Influencer-specific compensation (from campaign_influencer record)
  // Priority: custom_amount (negotiated/approved) > calculated_amount (default)
  const influencerCompensation = campaignInfluencer?.custom_amount || campaignInfluencer?.calculated_amount;
  const currencySymbol = campaign.currencies?.symbol || 'BHD';
  
  // Campaign deliverables
  const deliverables = campaign.campaign_deliverables || [];

  return (
    <View className="flex-1 bg-[#0F1D47]">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" backgroundColor="#0F1D47" translucent />
      
      {/* Branded Header */}
      <Animated.View 
        className="bg-[#0F1D47]"
        style={[{ paddingTop: insets.top }, headerAnimatedStyle]}
      >
        <View className="flex-row items-center px-5 pb-4 pt-3">
          <Pressable 
            onPress={() => router.back()}
            className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-white/10 active:bg-white/20"
          >
            <ArrowRight color="#FFFFFF" size={20} style={{ transform: [{ rotate: '180deg' }] }} />
          </Pressable>
          <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-white/10">
            <Megaphone color="#FFFFFF" size={20} />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-white" numberOfLines={1}>{campaign.name}</Text>
            <Text className="text-sm text-white/70">{campaign.clients?.name || 'Client'}</Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView
        ref={scrollViewRef}
        className="flex-1 bg-neutral-50 dark:bg-neutral-900"
        contentContainerStyle={{ paddingBottom: isPending || showNegotiationActions ? 200 : 120 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        {/* Offline Banner */}
        <OfflineBanner message="You're offline. Actions are disabled until you reconnect." />

        <Animated.View className="px-4 py-4" style={contentAnimatedStyle}>
          {/* Campaign Status Tags */}
          <View 
            className="rounded-2xl bg-white p-3 dark:bg-neutral-800"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <View className="flex-row flex-wrap gap-2">
              <View className={`rounded-full px-2.5 py-1 ${statusConfig.bg}`}>
                <Text className={`text-xs font-semibold ${statusConfig.text}`}>
                  {statusConfig.label}
                </Text>
              </View>
              {campaign.timing_type && (
                <View className="rounded-full bg-[#5CBFDC]/15 px-2.5 py-1">
                  <Text className="text-xs font-semibold text-[#5CBFDC]">
                    {campaign.timing_type === 'flexible' ? 'Flexible Dates' : 
                     campaign.timing_type === 'fixed' ? 'Fixed Date' : 'Date Range'}
                  </Text>
                </View>
              )}
              {deliverables.length > 0 && (
                <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-700">
                  <Text className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                    {deliverables.length} {deliverables.length === 1 ? 'deliverable' : 'deliverables'}
                  </Text>
                </View>
              )}
            </View>
            
            {/* Submit Content Shortcut - Only for accepted campaigns */}
            {isAccepted && (
              <Pressable
                onPress={() => router.push(`/(protected)/content/new?campaignId=${id}` as any)}
                className="mt-3 flex-row items-center justify-center gap-2 rounded-xl bg-[#0F1D47] py-3 active:opacity-80"
              >
                <UploadIcon color="#FFFFFF" size={18} />
                <Text className="font-semibold text-white">Submit Content</Text>
              </Pressable>
            )}
          </View>

          {/* Negotiation entry card - scrolls to thread when tapped */}
          {isNegotiating && (
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                const y = Math.max(0, negotiationSectionY.current - 20);
                scrollViewRef.current?.scrollTo({ y, animated: true });
              }}
              className="mt-4 flex-row items-center justify-between overflow-hidden rounded-2xl bg-purple-50/80 p-3 dark:bg-purple-950/30"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(168, 85, 247, 0.2)',
              }}
            >
              <View className="flex-row items-center gap-2">
                <View className="h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15">
                  <Note color="#A855F7" size={18} />
                </View>
                <View>
                  <Text className="font-semibold text-neutral-800 dark:text-neutral-100">
                    Discussion with the team
                  </Text>
                  <Text className="text-sm text-neutral-500 dark:text-neutral-400">
                    {negotiationMessagesLoading
                      ? 'Loading...'
                      : (negotiationMessages?.length ?? 0) === 0
                        ? 'No messages yet'
                        : `${negotiationMessages?.length ?? 0} ${(negotiationMessages?.length ?? 0) === 1 ? 'message' : 'messages'}`
                  }
                  </Text>
                </View>
              </View>
              <Text className="text-sm font-medium text-[#A855F7]">View</Text>
            </Pressable>
          )}

          {/* Response Deadline Alert */}
          {isPending && campaign.response_deadline && (
            <View 
              className="mt-4 overflow-hidden rounded-2xl bg-orange-50/50 dark:bg-orange-950/20"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(249, 115, 22, 0.15)',
              }}
            >
              <View className="flex-row items-center gap-3 px-3 py-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg bg-orange-500/15">
                  <AlarmClock color="#F97316" size={18} />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-orange-600">Response Required</Text>
                  <Text className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
                    Please respond by {formatDate(campaign.response_deadline)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Your Compensation & Deliverables Section */}
          <View 
            className="mt-4 overflow-hidden rounded-2xl bg-green-50/50 dark:bg-green-950/20"
            style={{
              borderWidth: 1,
              borderColor: 'rgba(34, 197, 94, 0.15)',
            }}
          >
            {/* Section Header */}
            <View className="flex-row items-center justify-between px-3 pb-2 pt-3">
              <View className="flex-row items-center gap-2">
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-green-500/15">
                  <CreditCard color="#22C55E" size={14} />
                </View>
                <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                  Your Offer
                </Text>
              </View>
              {influencerCompensation && (
                <View className="rounded-full bg-green-500 px-3 py-1">
                  <Text className="text-sm font-bold text-white">
                    {influencerCompensation} {currencySymbol}
                  </Text>
                </View>
              )}
            </View>
            
            {/* Section Content */}
            <View className="px-2 pb-2">
              <View className="rounded-xl bg-white p-3 dark:bg-neutral-800">
                {/* Deliverables List */}
                {deliverables.length > 0 ? (
                  <View className="gap-2">
                    {deliverables.map((deliverable, index) => (
                      <View
                        key={deliverable.id || index}
                        className="flex-row items-center justify-between"
                      >
                        <View className="flex-row items-center gap-2">
                          <View className="h-7 w-7 items-center justify-center rounded-lg bg-[#5CBFDC]/15">
                            <FileText color="#5CBFDC" size={14} />
                          </View>
                          <Text className="text-sm font-medium dark:text-white">
                            {deliverable.deliverable_types?.name || 'Deliverable'}
                          </Text>
                        </View>
                        <View className="rounded-full bg-neutral-100 px-2 py-0.5 dark:bg-neutral-700">
                          <Text className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                            {deliverable.quantity}x
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className="text-sm text-neutral-500 dark:text-neutral-400">
                    No specific deliverables assigned
                  </Text>
                )}
                
                {/* Compensation breakdown if no deliverables */}
                {!influencerCompensation && deliverables.length === 0 && (
                  <Text className="text-sm text-neutral-500 dark:text-neutral-400">
                    Compensation details will be shared after acceptance
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Campaign Details Section */}
          <View 
            className="mt-4 overflow-hidden rounded-2xl bg-[#5CBFDC]/5 dark:bg-[#5CBFDC]/10"
            style={{
              borderWidth: 1,
              borderColor: 'rgba(92, 191, 220, 0.15)',
            }}
          >
            {/* Section Header */}
            <View className="flex-row items-center gap-2 px-3 pb-2 pt-3">
              <View className="h-7 w-7 items-center justify-center rounded-lg bg-[#5CBFDC]/15">
                <Calendar color="#5CBFDC" size={14} />
              </View>
              <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                Details
              </Text>
            </View>
            
            {/* Section Content */}
            <View className="px-2 pb-2">
              <View className="rounded-xl bg-white p-3 dark:bg-neutral-800">
                <View className="gap-3">
                  <View className="flex-row items-start gap-3">
                    <Calendar color="#5CBFDC" size={18} />
                    <View className="flex-1">
                      <Text className="text-xs text-neutral-500 dark:text-neutral-400">Campaign Dates</Text>
                      <Text className="text-sm font-medium dark:text-white">
                        {campaign.campaign_dates && campaign.campaign_dates.length > 0
                          ? campaign.campaign_dates.map((d: any) => formatDate(d.date_time)).join(', ')
                          : campaign.start_date ? formatDate(campaign.start_date) : 'Dates TBD'}
                      </Text>
                    </View>
                  </View>
                  
                  <View className="flex-row items-start gap-3">
                    <Pin color="#5CBFDC" size={18} />
                    <View className="flex-1">
                      <Text className="text-xs text-neutral-500 dark:text-neutral-400">Location</Text>
                      <Text className="text-sm font-medium dark:text-white">{campaign.location || 'Location TBD'}</Text>
                    </View>
                  </View>

                  {campaign.content_draft_deadline && (
                    <View className="flex-row items-start gap-3">
                      <Note color="#5CBFDC" size={18} />
                      <View className="flex-1">
                        <Text className="text-xs text-neutral-500 dark:text-neutral-400">Content Draft Deadline</Text>
                        <Text className="text-sm font-medium dark:text-white">{formatDate(campaign.content_draft_deadline)}</Text>
                      </View>
                    </View>
                  )}

                  {campaign.content_post_deadline && (
                    <View className="flex-row items-start gap-3">
                      <UploadIcon color="#5CBFDC" size={18} />
                      <View className="flex-1">
                        <Text className="text-xs text-neutral-500 dark:text-neutral-400">Content Post Deadline</Text>
                        <Text className="text-sm font-medium dark:text-white">{formatDate(campaign.content_post_deadline)}</Text>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Description Section */}
          {campaign.description && (
            <View 
              className="mt-4 overflow-hidden rounded-2xl bg-neutral-100/80 dark:bg-neutral-800/50"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(0, 0, 0, 0.05)',
              }}
            >
              {/* Section Header */}
              <View className="flex-row items-center gap-2 px-3 pb-2 pt-3">
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-neutral-500/15">
                  <Note color="#6B7280" size={14} />
                </View>
                <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                  About Campaign
                </Text>
              </View>
              
              {/* Section Content */}
              <View className="px-2 pb-2">
                <View className="rounded-xl bg-white p-3 dark:bg-neutral-800">
                  <Text
                    className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300"
                    numberOfLines={descriptionExpanded ? undefined : 3}
                  >
                    {campaign.description}
                  </Text>
                  {campaign.description.length > 150 && (
                    <Pressable onPress={() => setDescriptionExpanded(!descriptionExpanded)} className="mt-2">
                      <Text className="text-sm font-semibold text-[#5CBFDC]">
                        {descriptionExpanded ? 'Show less' : 'Read more'}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          )}


          {/* Negotiation Thread - always show when in negotiation; loading, empty, or messages */}
          {isNegotiating && (
            <View
              onLayout={(e) => {
                negotiationSectionY.current = e.nativeEvent.layout.y;
              }}
              className="mt-4 overflow-hidden rounded-2xl bg-purple-50/50 dark:bg-purple-950/20"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(168, 85, 247, 0.15)',
              }}
            >
              <View className="flex-row items-center gap-2 px-3 pb-2 pt-3">
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-purple-500/15">
                  <Note color="#A855F7" size={14} />
                </View>
                <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                  Negotiation
                </Text>
              </View>

              <View className="px-2 pb-2">
                {negotiationMessagesLoading ? (
                  <View className="items-center justify-center py-8">
                    <ActivityIndicator size="small" color="#A855F7" />
                    <Text className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                      Loading messages...
                    </Text>
                  </View>
                ) : !negotiationMessages || negotiationMessages.length === 0 ? (
                  <View className="rounded-xl bg-white py-6 dark:bg-neutral-800">
                    <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                      No messages in this thread yet
                    </Text>
                  </View>
                ) : (
                  <View className="gap-2">
                    {negotiationMessages.map((msg) => (
                      <NegotiationMessage
                        key={msg.id}
                        senderName={
                          msg.sender_type === 'influencer'
                            ? 'You'
                            : (msg.sender?.full_name ?? 'Team')
                        }
                        senderRole={
                          (msg.sender?.role as 'influencer' | 'client' | 'admin' | 'employee') ?? 'admin'
                        }
                        message={msg.message}
                        proposedAmount={msg.proposed_compensation ?? undefined}
                        currencySymbol={currencySymbol}
                        sentAt={msg.created_at}
                        isOwnMessage={msg.sender_type === 'influencer'}
                      />
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Proposal Form */}
          {showProposalForm && (
            <View 
              className="mt-4 overflow-hidden rounded-2xl bg-[#5CBFDC]/5 dark:bg-[#5CBFDC]/10"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(92, 191, 220, 0.15)',
              }}
            >
              {/* Section Header */}
              <View className="flex-row items-center gap-2 px-3 pb-2 pt-3">
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-[#5CBFDC]/15">
                  <Note color="#5CBFDC" size={14} />
                </View>
                <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                  Your Proposal
                </Text>
              </View>
              
              {/* Section Content */}
              <View className="px-2 pb-2">
                <View className="rounded-xl bg-white p-3 dark:bg-neutral-800">
                  <View className="mb-3">
                    <Text className="mb-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">Proposed Amount (Optional)</Text>
                    <TextInput
                      value={proposedAmount}
                      onChangeText={setProposedAmount}
                      placeholder="e.g., 300"
                      keyboardType="numeric"
                      className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                    />
                  </View>

                  <View className="mb-3">
                    <Text className="mb-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">Notes & Explanation</Text>
                    <TextInput
                      value={proposalNotes}
                      onChangeText={setProposalNotes}
                      placeholder="Explain your proposal..."
                      multiline
                      numberOfLines={4}
                      className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                      style={{ minHeight: 80, textAlignVertical: 'top' }}
                    />
                  </View>

                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={handleSubmitProposal}
                      disabled={!proposalNotes.trim() || isProposalSubmitting || isOffline}
                      className="flex-1 flex-row items-center justify-center gap-2 rounded-lg bg-[#0F1D47] py-3"
                      style={{
                        opacity: !proposalNotes.trim() || isProposalSubmitting || isOffline ? 0.6 : 1,
                      }}
                    >
                      {isProposalSubmitting ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : null}
                      <Text className="text-sm font-semibold text-white">
                        {isProposalSubmitting ? 'Submitting...' : 'Submit Proposal'}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setShowProposalForm(false)}
                      disabled={isProposalSubmitting}
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-900"
                      style={{ opacity: isProposalSubmitting ? 0.6 : 1 }}
                    >
                      <Text className="text-sm font-medium dark:text-white">Cancel</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Decline Reason Input */}
          {showDeclineReason && (
            <View 
              className="mt-4 overflow-hidden rounded-2xl bg-red-50/50 dark:bg-red-950/20"
              style={{
                borderWidth: 1,
                borderColor: 'rgba(239, 68, 68, 0.15)',
              }}
            >
              <View className="px-3 py-3">
                <Text className="mb-2 text-sm font-medium text-red-600">Reason for declining (optional)</Text>
                <TextInput
                  value={declineReason}
                  onChangeText={setDeclineReason}
                  placeholder="Let them know why..."
                  multiline
                  numberOfLines={3}
                  className="rounded-lg border border-red-200 bg-white p-3 text-sm dark:border-red-900/30 dark:bg-neutral-800"
                  style={{ minHeight: 70, textAlignVertical: 'top' }}
                />
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Fixed Bottom Actions */}
      {isPending && !showProposalForm && (
        <View 
          className="absolute bottom-0 left-0 right-0 border-t border-neutral-200/80 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 10,
          }}
        >
          {isOffline && (
            <Text className="mb-2 text-center text-sm text-orange-500">
              You're offline. Actions are disabled.
            </Text>
          )}
          <View className="flex-row gap-3" style={{ opacity: isOffline ? 0.5 : 1 }}>
            <Pressable
              onPress={handleAccept}
              disabled={respondToCampaign.isPending || isOffline}
              className="flex-1 items-center rounded-xl bg-green-500 py-3.5"
              style={{
                shadowColor: '#22C55E',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text className="font-semibold text-white">
                {respondToCampaign.isPending ? 'Processing...' : 'Accept'}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleDecline}
              disabled={respondToCampaign.isPending || isOffline}
              className="flex-1 items-center rounded-xl border border-red-200 bg-red-50 py-3.5"
              style={{
                shadowColor: '#EF4444',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Text className="font-semibold text-red-600">Decline</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => setShowProposalForm(true)}
            disabled={isOffline}
            className="mt-3 items-center rounded-xl border border-neutral-200 bg-white py-3 dark:border-neutral-700 dark:bg-neutral-800"
            style={{ opacity: isOffline ? 0.5 : 1 }}
          >
            <Text className="font-semibold text-[#5CBFDC]">Propose Changes</Text>
          </Pressable>
        </View>
      )}

      {/* Negotiation Actions - only when negotiation is active (not yet accepted/rejected) */}
      {showNegotiationActions && (
        <View 
          className="absolute bottom-0 left-0 right-0 border-t border-neutral-200/80 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 10,
          }}
        >
          {isOffline && (
            <Text className="mb-2 text-center text-sm text-orange-500">
              You're offline. Actions are disabled.
            </Text>
          )}
          <View className="flex-row gap-3" style={{ opacity: isOffline ? 0.5 : 1 }}>
            <Pressable
              onPress={handleAcceptTerms}
              disabled={isOffline}
              className="flex-1 items-center rounded-xl bg-green-500 py-3.5"
              style={{
                shadowColor: '#22C55E',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text className="font-semibold text-white">Accept Terms</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowProposalForm(true)}
              disabled={isOffline}
              className="flex-1 items-center rounded-xl border border-neutral-200 bg-white py-3.5 dark:border-neutral-700 dark:bg-neutral-800"
            >
              <Text className="font-semibold dark:text-white">Counter-Propose</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        visible={showAcceptDialog}
        title="Accept Campaign"
        message="Are you sure you want to accept this campaign invitation?"
        icon="✅"
        variant="success"
        primaryButton={{
          label: 'Accept',
          onPress: confirmAccept,
        }}
        secondaryButton={{
          label: 'Cancel',
          onPress: () => {},
        }}
        onClose={() => setShowAcceptDialog(false)}
        loading={respondToCampaign.isPending}
      />

      <ConfirmationDialog
        visible={showDeclineDialog}
        title="Decline Campaign"
        message="Are you sure you want to decline this campaign invitation?"
        icon="❌"
        variant="destructive"
        primaryButton={{
          label: 'Decline',
          onPress: confirmDecline,
          variant: 'destructive',
        }}
        secondaryButton={{
          label: 'Cancel',
          onPress: () => {},
        }}
        onClose={() => setShowDeclineDialog(false)}
        loading={respondToCampaign.isPending}
      />

      <ConfirmationDialog
        visible={showAcceptTermsDialog}
        title="Accept Terms"
        message="Are you sure you want to accept the current negotiation terms?"
        icon="🤝"
        variant="success"
        primaryButton={{
          label: 'Accept Terms',
          onPress: confirmAcceptTerms,
        }}
        secondaryButton={{
          label: 'Cancel',
          onPress: () => {},
        }}
        onClose={() => setShowAcceptTermsDialog(false)}
        loading={acceptNegotiation.isPending}
      />
    </View>
  );
}
