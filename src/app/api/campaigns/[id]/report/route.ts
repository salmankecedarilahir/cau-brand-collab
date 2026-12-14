import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";

import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";
import { withAuth } from "@/lib/authz";
import { uuidSchema } from "@/lib/master-data-server";
import { CampaignReportPDF, CampaignReportData } from "@/components/pdf/CampaignReport";

const log = createLogger({ module: "api/campaigns/[id]/report" });

export const GET = withAuth<{ id: string }>(
  "campaign:write",
  async (_req: NextRequest, { params }) => {
    const { id } = await params;
    uuidSchema.parse(id);

    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        brand: { select: { name: true } },
        package: { select: { name: true } },
        videos: { orderBy: { postedAt: "desc" } },
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    if (campaign.videos.length === 0) {
      return NextResponse.json(
        { error: "Campaign belum punya video. Add video dulu sebelum generate report." },
        { status: 400 }
      );
    }

    const resolvedBrandName = campaign.brand.name;
    const resolvedPackageType = campaign.package?.name ?? null;

    const data: CampaignReportData = {
      brandName: resolvedBrandName,
      campaignName: campaign.campaignName,
      packageType: resolvedPackageType,
      startDate: campaign.startDate.toISOString(),
      endDate: campaign.endDate.toISOString(),
      notes: campaign.notes,
      videos: campaign.videos.map((v) => ({
        id: v.id,
        videoTitle: v.videoTitle,
        videoUrl: v.videoUrl,
        postedAt: v.postedAt.toISOString(),
        durationSeconds: v.durationSeconds,
        views: Number(v.views),
        likes: Number(v.likes),
        comments: Number(v.comments),
        shares: Number(v.shares),
        saves: Number(v.saves),
        watchTimeAvgSec: v.watchTimeAvgSec,
      })),
      channelConfig: null,
      channelMetrics: null,
      generatedAt: new Date().toISOString(),
    };

    const pdfStream = await renderToStream(CampaignReportPDF({ data }));

    log.info(
      {
        campaignId: id,
        brand: resolvedBrandName,
        videoCount: data.videos.length,
      },
      "Generated campaign report PDF"
    );

    const filename =
      resolvedBrandName.replace(/[^a-z0-9]/gi, "_") +
      "_" +
      campaign.campaignName.replace(/[^a-z0-9]/gi, "_") +
      "_Report.pdf";

    return new NextResponse(pdfStream as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="' + filename + '"',
        "Cache-Control": "private, no-store",
      },
    });
  },
  { log, errorMessage: "Failed to generate PDF" }
);