import type { FrameModel, FrameSolveResult } from './frame2d_engine';
import { frameCheckLabel } from './frame2d_checks';

export type ReportLang = 'fa' | 'en';

function escapeHtml(raw: string | number | undefined): string {
  const s = String(raw ?? '');
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtNum(val: number, digits = 2): string {
  if (!Number.isFinite(val)) return 'N/A';
  const cleaned = Math.abs(val) < 1e-9 ? 0 : val;
  return cleaned.toFixed(digits);
}

export function generateFrame2DReportMarkdown(
  model: FrameModel,
  solved: FrameSolveResult,
  lang: ReportLang = 'fa'
): string {
  const isFa = lang === 'fa';
  const title = isFa ? model.titleFa || model.id : model.titleEn || model.id;
  const scope = solved.analysisScope;
  const modeLabel =
    scope.analysisMode === 'p_delta'
      ? isFa
        ? `مرتبه دوم P-Δ / P-δ (${scope.pDeltaIterations ?? 0} تکرار، ${scope.pDeltaConverged ? 'همگرا' : 'عدم همگرایی کامل'})`
        : `2nd-Order P-Δ / P-δ (${scope.pDeltaIterations ?? 0} iters, ${scope.pDeltaConverged ? 'Converged' : 'Unconverged'})`
      : isFa
      ? 'تحلیل خطی–الاستیک مرتبه اول (First-Order Linear Elastic)'
      : 'First-Order Linear Elastic Analysis';

  const lines: string[] = [
    `# ${isFa ? 'گزارش محاسباتی تحلیل سازه دوبعدی' : '2D Structural Analysis Calculation Report'} — ${title}`,
    '',
    `- **${isFa ? 'شناسه مدل' : 'Model ID'}**: \`${model.id}\``,
    `- **${isFa ? 'روش تحلیل' : 'Analysis Mode'}**: ${modeLabel}`,
    `- **${isFa ? 'وضعیت حل' : 'Solver Status'}**: ${solved.ok ? frameCheckLabel(solved, isFa) : isFa ? `خطا: ${solved.errorFa}` : `FAILED: ${solved.errorEn}`}`,
    `- **${isFa ? 'تعداد گره‌ها / اعضا' : 'Nodes / Members'}**: ${model.nodes.length} / ${model.members.length}`,
    `- **${isFa ? 'درجات آزادی (آزاد/کل) و واکنش‌ها' : 'DOF (Free/Total) & Reactions'}**: ${solved.freeDofCount}/${solved.dofCount} | r = ${solved.reactionCount} | Ds = ${solved.indeterminacyDeg}`,
    `- **${isFa ? 'قرارداد علامت و دامنه کاربرد' : 'Sign Convention & Scope'}**: ${isFa ? scope.signConventionFa : scope.signConventionEn}`,
    '',
  ];

  if (!solved.ok) {
    return lines.join('\n');
  }

  lines.push(
    `## ${isFa ? '۱. کنترل تعادل استاتیکی کل سازه' : '1. Global Equilibrium Residuals'}`,
    `- **ΣFx Residual**: \`${solved.sumFxResidual_kN.toExponential(2)} kN\``,
    `- **ΣFy Residual**: \`${solved.sumFyResidual_kN.toExponential(2)} kN\``,
    `- **ΣMz Residual**: \`${solved.sumMzResidual_kNm.toExponential(2)} kN·m\``,
    '',
    `## ${isFa ? '۲. نتایج گره‌ها، تکیه‌گاه‌ها، فنرها و نشست‌ها' : '2. Nodal Displacements, Supports, Springs & Reactions'}`,
    `| Node | X (m) | Y (m) | Support | ux (mm) | uy (mm) | θ (mrad) | Rx (kN) | Ry (kN) | Mz (kN·m) |`,
    `|---|---:|---:|---|---:|---:|---:|---:|---:|---:|`
  );

  for (const n of model.nodes) {
    const nr = solved.nodeResults[n.id];
    const extraTags: string[] = [];
    if ((n.springKx_kNm ?? 0) > 0) extraTags.push(`kx=${n.springKx_kNm}`);
    if ((n.springKy_kNm ?? 0) > 0) extraTags.push(`ky=${n.springKy_kNm}`);
    if ((n.springKrz_kNmRad ?? 0) > 0) extraTags.push(`kθ=${n.springKrz_kNmRad}`);
    if (Math.abs(n.settleX_mm ?? 0) > 0) extraTags.push(`Δx=${n.settleX_mm}mm`);
    if (Math.abs(n.settleY_mm ?? 0) > 0) extraTags.push(`Δy=${n.settleY_mm}mm`);
    if (Math.abs(n.settleTheta_mrad ?? 0) > 0) extraTags.push(`Δθ=${n.settleTheta_mrad}mrad`);
    const supLabel = extraTags.length > 0 ? `${n.support} (${extraTags.join(', ')})` : n.support;
    lines.push(
      `| ${n.label} | ${fmtNum(n.x)} | ${fmtNum(n.y)} | ${supLabel} | ${fmtNum(nr.ux_mm, 3)} | ${fmtNum(nr.uy_mm, 3)} | ${fmtNum(nr.theta_mrad, 3)} | ${fmtNum(nr.rx_kN)} | ${fmtNum(nr.ry_kN)} | ${fmtNum(nr.rmz_kNm)} |`
    );
  }

  lines.push(
    '',
    `## ${isFa ? '۳. پوش نیروهای داخلی و کنترل تنش اعضا' : '3. Member Internal Force Envelopes & Stress Ratios'}`,
    `| Member | Kind | L (m) | Max |N| (kN) | Max |V| (kN) | Max |M| (kN·m) | Max δ_local (mm) | σ_max (MPa) | Ref Check | Thermal |`,
    `|---|---|---:|---:|---:|---:|---:|---:|---|---|`
  );

  for (const m of model.members) {
    const mr = solved.memberResults.find((r) => r.memberId === m.id);
    if (!mr) continue;
    const thTags: string[] = [];
    if (Math.abs(m.deltaT_C ?? 0) > 1e-6) thTags.push(`ΔT=${m.deltaT_C}°C`);
    if (Math.abs(m.tempGrad_C ?? 0) > 1e-6) thTags.push(`ΔTg=${m.tempGrad_C}°C`);
    const refLabel =
      mr.stressCheckKind === 'rc_elastic_only_unchecked'
        ? 'N/A (RC Elastic Only)'
        : `${fmtNum(mr.utilizationPct, 1)}% (σ/fy_ref)`;
    lines.push(
      `| ${mr.label} | ${m.kind} | ${fmtNum(mr.length_m)} | ${fmtNum(mr.maxAbsN_kN)} | ${fmtNum(mr.maxAbsV_kN)} | ${fmtNum(mr.maxAbsM_kNm)} | ${fmtNum(mr.maxLocalDefl_mm, 3)} | ${fmtNum(mr.maxCombinedStress_MPa, 2)} | ${refLabel} | ${thTags.join(', ') || '—'} |`
    );
  }

  if ((isFa ? solved.warningsFa : solved.warningsEn).length > 0) {
    lines.push('', `## ${isFa ? '۴. هشدارهای مهندسی' : '4. Engineering Notices'}`);
    for (const w of isFa ? solved.warningsFa : solved.warningsEn) {
      lines.push(`- ${w}`);
    }
  }

  lines.push(
    '',
    `---`,
    `*${isFa ? 'توضیح ضروری: این گزارش برای تحلیل آموزشی و بررسی رفتار الاستیک تولید شده است و جایگزین دفترچه محاسبات آیین‌نامه‌ای (ACI / AISC / مبحث دهم و نهم) نمی‌باشد.' : 'Educational Notice: Generated for structural mechanics education and elastic verification only. Does not substitute code-compliant design checks (AISC/ACI/Eurocode).'}*`
  );

  return lines.join('\n');
}

export function generateFrame2DReportHtml(
  model: FrameModel,
  solved: FrameSolveResult,
  lang: ReportLang = 'fa'
): string {
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const title = escapeHtml(isFa ? model.titleFa || model.id : model.titleEn || model.id);
  const scope = solved.analysisScope;
  const warnings = isFa ? solved.warningsFa : solved.warningsEn;

  const nodeRows = model.nodes
    .map((n) => {
      const nr = solved.nodeResults[n.id];
      const extras: string[] = [];
      if ((n.springKx_kNm ?? 0) > 0) extras.push(`kx=${n.springKx_kNm}`);
      if ((n.springKy_kNm ?? 0) > 0) extras.push(`ky=${n.springKy_kNm}`);
      if ((n.springKrz_kNmRad ?? 0) > 0) extras.push(`kθ=${n.springKrz_kNmRad}`);
      if (Math.abs(n.settleX_mm ?? 0) > 0) extras.push(`Δx=${n.settleX_mm}mm`);
      if (Math.abs(n.settleY_mm ?? 0) > 0) extras.push(`Δy=${n.settleY_mm}mm`);
      if (Math.abs(n.settleTheta_mrad ?? 0) > 0) extras.push(`Δθ=${n.settleTheta_mrad}mrad`);
      return `<tr>
        <td><strong>${escapeHtml(n.label)}</strong></td>
        <td class="num">${fmtNum(n.x)}</td>
        <td class="num">${fmtNum(n.y)}</td>
        <td>${escapeHtml(n.support)}${extras.length ? `<br><small>${escapeHtml(extras.join(', '))}</small>` : ''}</td>
        <td class="num">${nr ? fmtNum(nr.ux_mm, 3) : '—'}</td>
        <td class="num">${nr ? fmtNum(nr.uy_mm, 3) : '—'}</td>
        <td class="num">${nr ? fmtNum(nr.theta_mrad, 3) : '—'}</td>
        <td class="num">${nr ? fmtNum(nr.rx_kN) : '—'}</td>
        <td class="num">${nr ? fmtNum(nr.ry_kN) : '—'}</td>
        <td class="num">${nr ? fmtNum(nr.rmz_kNm) : '—'}</td>
      </tr>`;
    })
    .join('');

  const memberRows = model.members
    .map((m) => {
      const mr = solved.memberResults.find((r) => r.memberId === m.id);
      if (!mr) return '';
      const th: string[] = [];
      if (Math.abs(m.deltaT_C ?? 0) > 1e-6) th.push(`ΔT=${m.deltaT_C}°C`);
      if (Math.abs(m.tempGrad_C ?? 0) > 1e-6) th.push(`ΔTg=${m.tempGrad_C}°C`);
      const refStr =
        mr.stressCheckKind === 'rc_elastic_only_unchecked'
          ? 'N/A (RC)'
          : `${fmtNum(mr.utilizationPct, 1)}%`;
      return `<tr>
        <td><strong>${escapeHtml(mr.label)}</strong></td>
        <td>${escapeHtml(m.kind)}${m.releaseStart || m.releaseEnd ? ` (${m.releaseStart ? 'H1' : ''}${m.releaseEnd ? 'H2' : ''})` : ''}</td>
        <td class="num">${fmtNum(mr.length_m)}</td>
        <td class="num">${fmtNum(mr.maxAbsN_kN)}</td>
        <td class="num">${fmtNum(mr.maxAbsV_kN)}</td>
        <td class="num">${fmtNum(mr.maxAbsM_kNm)}</td>
        <td class="num">${fmtNum(mr.maxLocalDefl_mm, 3)}</td>
        <td class="num">${fmtNum(mr.maxCombinedStress_MPa, 2)}</td>
        <td class="num">${escapeHtml(refStr)}</td>
        <td class="num">${escapeHtml(th.join(' · ') || '—')}</td>
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="${isFa ? 'fa' : 'en'}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${isFa ? 'گزارش محاسباتی' : 'Calculation Report'} — ${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif; color: #0f172a; background: #fff; margin: 28px auto; max-width: 980px; padding: 0 20px; line-height: 1.55; }
    h1 { font-size: 20px; margin: 0 0 6px; color: #0f766e; }
    h2 { font-size: 15px; margin: 22px 0 8px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; color: #1e293b; }
    .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; font-size: 13px; margin: 12px 0; }
    .meta b { color: #334155; }
    .scope { font-size: 12.5px; background: #f0fdfa; border: 1px solid #99f6e4; color: #115e59; border-radius: 8px; padding: 10px 14px; margin: 10px 0; }
    .warn { font-size: 12.5px; background: #fffbeb; border: 1px solid #7CC4FF; color: #0066D6; border-radius: 8px; padding: 10px 14px; margin: 10px 0; }
    .err { font-size: 13px; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; border-radius: 8px; padding: 12px 14px; margin: 12px 0; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; }
    th { background: #f1f5f9; font-weight: 700; text-align: start; }
    td.num { direction: ltr; text-align: right; font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 11.5px; color: #475569; }
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>
  <h1>${isFa ? 'دفترچه خلاصه تحلیل سازه دوبعدی (FEM / DSM)' : '2D Structural Analysis Calculation Sheet (FEM / DSM)'}</h1>
  <div style="font-size:14px;font-weight:600;color:#334155">${title} (<code>${escapeHtml(model.id)}</code>)</div>

  <div class="meta">
    <div><b>${isFa ? 'نوع تحلیل:' : 'Analysis Mode:'}</b> ${
      scope.analysisMode === 'p_delta'
        ? isFa
          ? `مرتبه دوم P-Δ / P-δ (${scope.pDeltaIterations ?? 0} تکرار)`
          : `2nd-Order P-Δ / P-δ (${scope.pDeltaIterations ?? 0} iterations)`
        : isFa
        ? 'خطی الاستیک مرتبه اول'
        : '1st-Order Linear Elastic'
    }</div>
    <div><b>${isFa ? 'گره‌ها / اعضا:' : 'Nodes / Members:'}</b> ${model.nodes.length} / ${model.members.length}</div>
    ${solved.ok ? `<div>${frameCheckLabel(solved, isFa)}</div>
    <div><b>${isFa ? 'درجات آزادی و نامعینی:' : 'DOF & Indeterminacy:'}</b> ${solved.freeDofCount}/${solved.dofCount} · Ds = ${solved.indeterminacyDeg}</div>
    <div><b>${isFa ? 'مانده تعادل کل:' : 'Equilibrium Residuals:'}</b> <span dir="ltr">ΣFx=${solved.sumFxResidual_kN.toExponential(2)} kN, ΣFy=${solved.sumFyResidual_kN.toExponential(2)} kN, ΣMz=${solved.sumMzResidual_kNm.toExponential(2)} kN·m</span></div>` : ''}
  </div>

  <div class="scope">
    <strong>${isFa ? 'دامنه و قرارداد علامت:' : 'Scope & Sign Convention:'}</strong>
    ${escapeHtml(isFa ? scope.signConventionFa : scope.signConventionEn)}
  </div>

  ${!solved.ok ? `<div class="err"><strong>${isFa ? 'خطای تحلیل:' : 'Solver Error:'}</strong> ${escapeHtml(isFa ? solved.errorFa : solved.errorEn)}</div>` : ''}
  ${warnings.length > 0 ? `<div class="warn">${warnings.map((w) => `<div>• ${escapeHtml(w)}</div>`).join('')}</div>` : ''}

  ${
    solved.ok
      ? `<h2>${isFa ? '۱. تغییرمکان گره‌ها و واکنش‌های تکیه‌گاهی / فنری' : '1. Nodal Displacements & Support / Spring Reactions'}</h2>
         <table>
           <thead>
             <tr>
               <th>${isFa ? 'گره' : 'Node'}</th>
               <th>X (m)</th>
               <th>Y (m)</th>
               <th>${isFa ? 'تکیه‌گاه / فنر / نشست' : 'Support / Spring / Settle'}</th>
               <th>ux (mm)</th>
               <th>uy (mm)</th>
               <th>θ (mrad)</th>
               <th>Rx (kN)</th>
               <th>Ry (kN)</th>
               <th>Mz (kN·m)</th>
             </tr>
           </thead>
           <tbody>${nodeRows}</tbody>
         </table>

         <h2>${isFa ? '۲. پوش نیروهای داخلی و کنترل تنش الاستیک مرجع اعضا' : '2. Member Envelopes & Reference Elastic Stress Ratios'}</h2>
         <table>
           <thead>
             <tr>
               <th>${isFa ? 'عضو' : 'Member'}</th>
               <th>${isFa ? 'نوع' : 'Kind'}</th>
               <th>L (m)</th>
               <th>|N|max (kN)</th>
               <th>|V|max (kN)</th>
               <th>|M|max (kN·m)</th>
               <th>δ_loc (mm)</th>
               <th>σ_max (MPa)</th>
               <th>σ/fy Ref</th>
               <th>${isFa ? 'حرارت' : 'Thermal'}</th>
             </tr>
           </thead>
           <tbody>${memberRows}</tbody>
         </table>`
      : ''
  }

  <div class="footer">
    ${isFa
      ? 'یادآوری آموزشی: این گزارش صرفاً خروجی حلگر خطی/مرتبه دوم آموزشی است و جایگزین محاسبات و کنترل‌های آیین‌نامه‌ای طراحی سازه نیست.'
      : 'Educational Notice: Output from educational elastic/P-Δ solver; does not replace code-based structural design checks (AISC/ACI/Eurocode).'}
  </div>
</body>
</html>`;
}
