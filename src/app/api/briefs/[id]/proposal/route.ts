import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";

import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";
import { withAuth } from "@/lib/authz";
import { formatBrandContactDisplay, uuidSchema } from "@/lib/master-data-server";
import { ProposalReportPDF, ProposalReportData } from "@/components/pdf/ProposalReport";

const log = createLogger({ module: "api/briefs/[id]/proposal" });

export const GET = withAuth<{ id: string }>(
  "brief:write",
  async (_req: NextRequest, { params }) => {
    const { id } = await params;
    uuidSchema.parse(id);

    const brief = await prisma.brief.findUnique({
      where: { id },
      include: {
        brand: { select: { name: true } },
        contact: { select: { name: true, position: true, phone: true, email: true } },
        package: { select: { name: true } },
      },
    });

    if (!brief) {
      return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    }

    // Validation: required fields untuk proposal
    if (!brief.campaignName || !brief.startDate || !brief.endDate) {
      return NextResponse.json(
        {
          error: "Brief belum lengkap. Wajib ada Campaign Name, Start Date, End Date sebelum generate proposal.",
        },
        { status: 400 }
      );
    }

    const resolvedBrandName = brief.brand.name;
    const resolvedBrandContact = brief.contact
      ? formatBrandContactDisplay(brief.contact)
      : null;
    const resolvedPackageType = brief.package?.name ?? null;

    // Build proposal data (tanpa analitik kanal — di luar ruang lingkup skripsi)
    const data: ProposalReportData = {
      brandName: resolvedBrandName,
      brandContact: resolvedBrandContact,
      campaignName: brief.campaignName,
      description: brief.description,
      packageType: resolvedPackageType,
      customPrice: brief.customPrice,
      deliverables: brief.deliverables,
      startDate: brief.startDate.toISOString(),
      endDate: brief.endDate.toISOString(),
      viewsGuarantee: brief.viewsGuarantee,
      requirements: brief.requirements,
      channelConfig: null,
      channelMetrics: null,
      generatedAt: new Date().toISOString(),
    };

    const pdfStream = await renderToStream(ProposalReportPDF({ data }));

    log.info(
      {
        briefId: id,
        brand: resolvedBrandName,
        campaign: brief.campaignName,
      },
      "Generated proposal PDF"
    );

    const filename =
      "Proposal_" +
      resolvedBrandName.replace(/[^a-z0-9]/gi, "_") +
      "_" +
      brief.campaignName.replace(/[^a-z0-9]/gi, "_") +
      ".pdf";

    return new NextResponse(pdfStream as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="' + filename + '"',
        "Cache-Control": "private, no-store",
      },
    });
  },
  { log, errorMessage: "Failed to generate proposal PDF" }
);