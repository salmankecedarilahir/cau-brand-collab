import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";
import { withAuth } from "@/lib/authz";
import {
  handleMasterDataError,
  optionalHttpUrlSchema,
  resolveActiveBrand,
  resolveActivePackage,
} from "@/lib/master-data-server";
import { isoDateOrDatetimeSchema } from "@/lib/validation";

const log = createLogger({ module: "api/campaigns" });

const campaignSchema = z.object({
  brandId: z.string().uuid("Brand wajib dipilih dari Master Data"),
  brandLogoUrl: optionalHttpUrlSchema,
  campaignName: z.string().trim().min(1, "Campaign name wajib diisi").max(200),
  packageId: z.string().uuid("Paket tidak valid").nullable().optional(),
  startDate: isoDateOrDatetimeSchema,
  endDate: isoDateOrDatetimeSchema,
  notes: z.string().max(2000).nullable().optional(),
});

export const GET = withAuth(
  "campaign:read",
  async () => {
    const campaigns = await prisma.campaign.findMany({
      include: {
        brand: { select: { id: true, name: true, logoUrl: true, isActive: true } },
        package: { select: { id: true, name: true, isActive: true } },
        _count: { select: { videos: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      campaigns: campaigns.map((c) => ({
        id: c.id,
        brandId: c.brandId,
        brandName: c.brand.name,
        brandLogoUrl: c.brand.logoUrl ?? c.brandLogoUrl,
        campaignName: c.campaignName,
        packageId: c.packageId,
        packageType: c.package?.name ?? null,
        startDate: c.startDate.toISOString(),
        endDate: c.endDate.toISOString(),
        notes: c.notes,
        videoCount: c._count.videos,
        createdAt: c.createdAt.toISOString(),
      })),
    });
  },
  { log, errorMessage: "Failed to list campaigns" }
);

export const POST = withAuth(
  "campaign:write",
  async (req: NextRequest) => {
    try {
      const body = await req.json();
      const parsed = campaignSchema.parse(body);

      const startDate = new Date(parsed.startDate);
      const endDate = new Date(parsed.endDate);

      if (endDate < startDate) {
        return NextResponse.json(
          { error: "End date harus setelah start date" },
          { status: 400 }
        );
      }

      const brand = await resolveActiveBrand(prisma, parsed.brandId);
      const pkg = parsed.packageId
        ? await resolveActivePackage(prisma, parsed.packageId)
        : null;

      const resolvedLogoUrl = parsed.brandLogoUrl ?? brand.logoUrl ?? null;

      const campaign = await prisma.campaign.create({
        data: {
          brandId: brand.id,
          brandLogoUrl: resolvedLogoUrl,
          campaignName: parsed.campaignName,
          packageId: pkg?.id ?? null,
          startDate,
          endDate,
          notes: parsed.notes ?? null,
        },
      });

      log.info(
        {
          id: campaign.id,
          brandId: brand.id,
          brand: brand.name,
        },
        "Created campaign"
      );

      return NextResponse.json({
        success: true,
        campaign: {
          ...campaign,
          brandName: brand.name,
          packageType: pkg?.name ?? null,
        },
      });
    } catch (err) {
      const handled = handleMasterDataError(err);
      if (handled) return handled;
      throw err;
    }
  },
  { log, errorMessage: "Failed to create campaign", useFirstZodMessage: true }
);
