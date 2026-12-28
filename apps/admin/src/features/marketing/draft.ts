import type { CampaignInput, MarketingCampaign } from '@/lib/operations-api';

export const audiences = {
  night_owls: 'Pelanggan malam',
  all_active: 'Aktif dalam 14 hari',
  at_risk: 'Tidak kembali dalam 21 hari',
};
export const objectives = {
  night: 'Kunjungan malam',
  retention: 'Kunjungan kembali',
};

export function editable(campaign: MarketingCampaign) {
  return (
    campaign.status === 'DRAFT' &&
    !campaign.targetUserId &&
    !campaign.includeHeaderMedia &&
    Object.hasOwn(audiences, campaign.audience) &&
    Object.hasOwn(objectives, campaign.objective)
  );
}

export function draftFor(campaign?: MarketingCampaign): CampaignInput {
  return {
    name: campaign?.name ?? '',
    objective: campaign?.objective ?? 'retention',
    audience: campaign?.audience ?? 'all_active',
    branchId: campaign?.branchId ?? undefined,
    discountPercent: campaign?.discountPercent ?? 0,
    expiresInHours: campaign?.expiresInHours ?? 24,
    message:
      campaign?.message ?? "Warkop Ya'reh Surabaya, Jetis Kulon dan Prapen.",
    includeHeaderMedia: false,
  };
}
