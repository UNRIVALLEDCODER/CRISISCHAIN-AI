const COLORS = {
  navy: [11, 23, 54],
  cyan: [14, 165, 233],
  purple: [126, 87, 194],
  ink: [31, 41, 55],
  muted: [91, 103, 120],
  line: [210, 219, 230],
  pale: [239, 246, 252],
  white: [255, 255, 255],
};

const printable = (value) =>
  String(value ?? "Unavailable")
    .replace(/[—–]/g, "-")
    .replace(/[•·]/g, "|")
    .replace(/→/g, "->")
    .replace(/°/g, " deg ")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/’/g, "'")
    .replace(/“|”/g, '"')
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export async function createSituationReportPdf(report) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 19;
  let y = 20;

  doc.setProperties({
    title: "CRISISCHAIN AI - Disaster Situation Report",
    subject: report.incidentName,
    creator: "CRISISCHAIN AI",
  });

  const ensureSpace = (height) => {
    if (y + height <= bottomLimit) return;
    doc.addPage();
    y = 20;
  };

  const writeLines = (
    value,
    {
      size = 9,
      color = COLORS.ink,
      bold = false,
      indent = 0,
      lineHeight = 4.7,
    } = {},
  ) => {
    const text = printable(value) || "Unavailable";
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
  };

  const bullet = (value) =>
    writeLines(`- ${value}`, { indent: 2, lineHeight: 4.6 });

  const section = (title) => {
    ensureSpace(19);
    y += 3;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.navy);
    doc.text(printable(title).toUpperCase(), margin, y);
    y += 2;
    doc.setDrawColor(...COLORS.cyan);
    doc.setLineWidth(0.6);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const table = (headers, rows, widths) => {
    const rowHeight = (values) =>
      Math.max(
        ...values.map((value, index) => {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          return doc.splitTextToSize(printable(value), widths[index] - 3)
            .length;
        }),
      ) *
        4 +
      3.2;

    const drawRow = (values, isHeader = false) => {
      const height = rowHeight(values);
      ensureSpace(height);
      let x = margin;
      values.forEach((value, index) => {
        doc.setFillColor(
          ...(isHeader
            ? COLORS.navy
            : Math.round(y * 10) % 2
              ? COLORS.pale
              : COLORS.white),
        );
        doc.setDrawColor(...COLORS.line);
        doc.rect(x, y, widths[index], height, "FD");
        doc.setFont("helvetica", isHeader ? "bold" : "normal");
        doc.setFontSize(8);
        doc.setTextColor(...(isHeader ? COLORS.white : COLORS.ink));
        const lines = doc.splitTextToSize(printable(value), widths[index] - 3);
        doc.text(lines, x + 1.5, y + 3.1);
        x += widths[index];
      });
      y += height;
    };

    ensureSpace(rowHeight(headers) + (rows.length ? rowHeight(rows[0]) : 0));
    drawRow(headers, true);
    rows.forEach((row) => drawRow(row));
    y += 3;
  };

  doc.setFillColor(...COLORS.navy);
  doc.rect(0, 0, pageWidth, 42, "F");
  doc.setFillColor(...COLORS.cyan);
  doc.rect(margin, 12, 2, 20, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.white);
  doc.text("CRISISCHAIN AI", margin + 7, 17);
  doc.setFontSize(19);
  doc.text("DISASTER SITUATION REPORT", margin + 7, 27);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(196, 213, 231);
  doc.text(
    "ACADEMIC DEMONSTRATION | NOT AN OFFICIAL EMERGENCY DOCUMENT",
    margin + 7,
    34,
  );
  y = 51;

  section("1. Report Summary");
  writeLines(`Generated: ${report.generatedAt}`, { bold: true });
  writeLines(`Selected region: ${report.region}`);
  writeLines(`Selected incident/scenario: ${report.incidentName}`);
  writeLines(`Data designation: ${report.dataDesignation}`, {
    bold: true,
    color: report.simulated ? COLORS.purple : COLORS.cyan,
  });
  writeLines(`Report identifier: ${report.incidentId}`);

  section("2. Incident Overview");
  writeLines(`Primary hazard: ${report.primaryHazard}`);
  writeLines(`Location: ${report.region}`);
  writeLines(`Incident identifier: ${report.incidentId}`);
  writeLines(`Assessment timestamp: ${report.assessedAt}`);
  writeLines(`Current status: ${report.currentStatus}`);
  writeLines(
    `Incident source: ${report.simulated ? "User-selected illustrative scenario" : "No incident record selected; dashboard-level assessment"}`,
  );

  section("3. Risk Assessment");
  writeLines(`Risk score: ${report.riskScore}`);
  writeLines(`Risk category: ${report.riskCategory}`);
  writeLines(`Assessment method: ${report.assessmentMethod}`);
  report.contributingFactors.forEach(bullet);
  writeLines(`Missing observations: ${report.missingObservations}`);
  writeLines(`Explanation: ${report.assessmentExplanation}`);

  section("4. Cascading Hazard Analysis");
  writeLines(`Initial hazard: ${report.primaryHazard}`);
  writeLines(
    `Potential intermediate hazards: ${report.intermediateHazards.join("; ") || "Unavailable"}`,
  );
  writeLines(
    `Potential downstream consequences: ${report.downstreamHazards.join("; ") || "Unavailable"}`,
  );
  if (report.cascadeNodes.length) {
    table(
      [
        "Stage",
        "Engine node / hazard",
        "Model output",
        "Severity / status",
        "Time horizon",
      ],
      report.cascadeNodes.map((node) => [
        node.stage,
        `${node.title} - ${node.description}`,
        `${node.probability}% (engine output)`,
        `${node.severity} / ${node.status}`,
        node.time,
      ]),
      [16, 69, 27, 34, 28],
    );
  } else {
    writeLines(
      "No incident-specific cascade result is shared with the current dashboard assessment.",
    );
  }
  writeLines(`Model limitations: ${report.modelLimitations}`);

  section("5. Weather Information");
  writeLines(`Weather location: ${report.weatherLocation}`);
  writeLines(`Weather data type: ${report.weatherType}`);
  writeLines(`Source: ${report.weatherSource}`);
  writeLines(`Provider timestamp: ${report.weatherTimestamp}`);
  if (report.weatherRows.length) {
    table(
      ["Current-condition field", "Value", "Unit / timestamp"],
      report.weatherRows,
      [62, 44, 68],
    );
  } else {
    writeLines("No weather values are currently available.");
  }
  writeLines(`Forecast information: ${report.forecastInfo}`);

  section("6. Alert Summary");
  if (report.scenarioAlert) {
    writeLines(`Scenario advisory: ${report.scenarioAlert}`, { bold: true });
    writeLines(
      "Alert status: Engine classification only; this is not a public warning or dispatched alert.",
    );
  }
  if (report.matchedAlerts.length) {
    table(
      [
        "Severity",
        "Configured bulletin",
        "Region / displayed issue time",
        "Status / source note",
      ],
      report.matchedAlerts.map((alert) => [
        alert.severity,
        `${alert.title} | Description: ${alert.description} | Action: ${alert.actionRequired}`,
        `${alert.region}\n${alert.time}`,
        `Status field unavailable. Preconfigured UI bulletin; source ${alert.source} is not independently verified in this report.`,
      ]),
      [20, 65, 42, 47],
    );
  } else if (!report.scenarioAlert) {
    writeLines(
      "No matching incident alert record is available in shared report data.",
    );
  }
  if (report.liveAssessmentAlert)
    writeLines(
      `Current-weather rules assessment: ${report.liveAssessmentAlert} (rule-based advisory; not an official alert).`,
    );

  section("7. Potentially Exposed Infrastructure");
  if (report.infrastructureRows.length) {
    writeLines(
      "The following are generic engine categories and hypothetical exposure outputs, not verified assets at the selected coordinates.",
    );
    table(
      [
        "Engine-listed asset category",
        "Type",
        "Model risk",
        "Suggested action",
      ],
      report.infrastructureRows,
      [49, 31, 24, 70],
    );
  } else {
    writeLines(
      "No location-verified infrastructure inventory is available for this report.",
    );
  }

  section("8. Preventive Action Plan");
  if (report.recommendations.length) {
    writeLines(
      "Scenario engine recommendations (illustrative; not dispatched):",
      { bold: true },
    );
    report.recommendations.forEach(bullet);
  }
  if (report.actionPlans.length) {
    writeLines("Existing planner checklist:", { bold: true });
    table(
      ["Phase", "Action", "Priority", "Checklist state / authority"],
      report.actionPlans.map((item) => [
        item.phase,
        `${item.title} | ${item.action}`,
        item.priority,
        `${item.completed ? "Marked complete in UI" : "Not marked complete"} | ${item.authority}`,
      ]),
      [38, 81, 22, 33],
    );
  }
  if (!report.recommendations.length && !report.actionPlans.length)
    writeLines("No preventive action information is available.");

  section("9. Data Sources and Limitations");
  report.connectedSources.forEach((source) => bullet(source));
  report.simulatedSources.forEach((source) => bullet(source));
  report.dataLimitations.forEach((limitation) => bullet(limitation));

  section("10. Disclaimer");
  writeLines(
    "Simulated assessments are illustrative decision-support outputs, not validated emergency forecasts or official emergency instructions. Engine scores and node percentages are model outputs, not calibrated real-world probabilities. Live weather values are provider current-condition API values and are not independently verified ground-station measurements.",
    { size: 9.2, bold: true, lineHeight: 5.2 },
  );
  writeLines(
    "This academic demonstration report is not an official government, disaster-management, or emergency-services document.",
    { size: 9.2, bold: true, lineHeight: 5.2 },
  );

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      `CRISISCHAIN AI | Generated ${printable(report.generatedAt)}`,
      margin,
      pageHeight - 8,
    );
    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: "right" },
    );
  }

  const filename =
    printable(report.incidentName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "dashboard";
  doc.save(`crisischain-situation-report-${filename}.pdf`);
}
