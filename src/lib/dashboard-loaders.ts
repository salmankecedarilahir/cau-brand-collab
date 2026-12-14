import type { Role } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { redactBrief } from "@/lib/redact";
import { formatBrandContactDisplay } from "@/lib/master-data-server";

export async function loadInitialBriefs(role: Role) {
  const briefs = await prisma.brief.findMany({
    select: {
      id: true,
      inquiryDate: true,
      status: true,
      campaignName: true,
      customPrice: true,
      startDate: true,
      endDate: true,
      campaignId: true,
      createdAt: true,
      updatedAt: true,
      brand: { select: { name: true } },
      contact: {
        select: { name: true, position: true, phone: true, email: true },
      },
      leadSource: { select: { name: true } },
      package: { select: { name: true } },
      assignees: {
        select: { staff: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
      campaign: {
        select: {
          id: true,
          campaignName: true,
          brand: { select: { name: true } },
        },
      },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return briefs.map((b) =>
    redactBrief(
      {
        id: b.id,
        brandName: b.brand.name,
        brandContact: b.contact ? formatBrandContactDisplay(b.contact) : null,
        inquiryDate: b.inquiryDate.toISOString(),
        source: b.leadSource?.name ?? null,
        status: b.status,
        campaignName: b.campaignName,
        packageType: b.package?.name ?? null,
        customPrice: b.customPrice,
        startDate: b.startDate?.toISOString() ?? null,
        endDate: b.endDate?.toISOString() ?? null,
        assignedTo:
          b.assignees.length > 0
            ? b.assignees.map((a) => a.staff.name).join(", ")
            : null,
        campaignId: b.campaignId,
        campaign: b.campaign
          ? {
              id: b.campaign.id,
              campaignName: b.campaign.campaignName,
              brandName: b.campaign.brand.name,
            }
          : null,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      },
      role
    )
  );
}

export async function loadInitialCampaigns() {
  const campaigns = await prisma.campaign.findMany({
    select: {
      id: true,
      brandLogoUrl: true,
      campaignName: true,
      startDate: true,
      endDate: true,
      notes: true,
      createdAt: true,
      brand: { select: { name: true, logoUrl: true } },
      package: { select: { name: true } },
      _count: { select: { videos: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return campaigns.map((c) => ({
    id: c.id,
    brandName: c.brand.name,
    brandLogoUrl: c.brand.logoUrl ?? c.brandLogoUrl,
    campaignName: c.campaignName,
    packageType: c.package?.name ?? null,
    startDate: c.startDate.toISOString(),
    endDate: c.endDate.toISOString(),
    notes: c.notes,
    videoCount: c._count.videos,
    createdAt: c.createdAt.toISOString(),
  }));
}

export async function loadInitialMasterBrands() {
  const brands = await prisma.brand.findMany({
    include: {
      _count: {
        select: {
          briefs: true,
          campaigns: true,
          contacts: true,
        },
      },
    },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return brands.map((b) => ({
    id: b.id,
    name: b.name,
    logoUrl: b.logoUrl,
    industry: b.industry,
    notes: b.notes,
    isActive: b.isActive,
    referenceCount: b._count.briefs + b._count.campaigns,
    contactCount: b._count.contacts,
  }));
}
