(() => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHeroA() {
    const root = document.querySelector('[data-hero-a]');
    if (!root) return;

    const stage = root.querySelector('[data-hero-a-stage]');
    const svg = root.querySelector('[data-hero-a-svg]');
    if (!stage || !svg) return;

    const presets = {
      flat: { head: 0, foot: 0, lift: 0, ref: 'GF105 / BF111 · Flat Rest' },
      zerog: { head: 32, foot: 34, lift: 0, ref: 'BF111 / D702 · Zero-Gravity' },
      snore: { head: 14, foot: 0, lift: 0, ref: 'LS301 / E5 · Anti-Snore 14°' },
      tv: { head: 58, foot: 28, lift: 0, ref: 'BF301 / LS301 · TV & Lounge' },
      hilow: { head: 40, foot: 18, lift: 44, ref: 'HS101 / D704 · Hi-Low 39–69cm' },
    };

    const demoSequence = [
      { preset: 'zerog', xray: false, led: true, massage: false, msg: 'Auto Showcase · Zero-Gravity 32° / 34° — click any control to take over' },
      { preset: 'tv', xray: false, led: true, massage: false, msg: 'Auto Showcase · TV & Lounge 58° / 28° — click any control to take over' },
      { preset: 'hilow', xray: false, led: true, massage: false, msg: 'Auto Showcase · Hi-Low Care Lift 39–69 cm — click any control to take over' },
      { preset: 'zerog', xray: true, led: true, massage: false, msg: 'Auto Showcase · Chassis X-Ray View (2mm Cold-Drawn Steel & Actuators)' },
      { preset: 'snore', xray: false, led: true, massage: true, msg: 'Auto Showcase · Anti-Snore 14° + Dual-Zone Massage Pulse' },
      { preset: 'flat', xray: false, led: true, massage: false, msg: 'Auto Showcase · Flat Recovery Position — try presets or sliders below' },
    ];

    const hotspotsData = {
      steel: {
        eyebrow: 'Structural Chassis',
        title: '2mm Cold-Drawn Steel & Dual Actuators',
        desc: 'Welded perimeter sub-frame rated up to 750–850 lbs depending on model, with modular 1–4 motor kinematics.',
        href: '/products/smart-beds/',
        cta: 'Explore Smart Beds →',
      },
      ups: {
        eyebrow: 'Logistics Economics',
        title: '4.3" Foldable UPS Carton · Up to 650/40HQ',
        desc: 'BF111 / BC101 / BC201 fold and detach to cut outbound parcel dim weight and maximize 40HQ fill rates.',
        href: '/products/adjustable-bed-bases/',
        cta: 'Filter UPS Bases →',
      },
      addons: {
        eyebrow: 'Modular OEM Upgrades',
        title: 'Lumbar Lift, Massage, LED & Anti-Snore',
        desc: 'Configure wireless memory presets, dual USB A+C, underbed LED, vibration massage, and offline voice/anti-snore.',
        href: '/oem-odm/',
        cta: 'Configure OEM Build →',
      },
      mattress: {
        eyebrow: 'Articulating Mattress Pairing',
        title: 'W1–W8 Smart & 25cm Companion Mattresses',
        desc: 'Contour-flex hybrid foam and herringbone pocket-spring cores designed to track 0–65° backrest articulation.',
        href: '/products/smart-mattresses/',
        cta: 'View Mattresses →',
      },
    };

    const $ = (sel) => root.querySelector(sel);
    const els = {
      hudHead: $('[data-hud-head]'),
      hudFoot: $('[data-hud-foot]'),
      hudLift: $('[data-hud-lift]'),
      hudRef: $('[data-hud-ref]'),
      headVal: $('[data-head-val]'),
      footVal: $('[data-foot-val]'),
      headSlider: $('[data-slider-head]'),
      footSlider: $('[data-slider-foot]'),
      presetBtns: [...root.querySelectorAll('[data-preset]')],
      xrayBtn: $('[data-toggle-xray]'),
      ledBtn: $('[data-toggle-led]'),
      massageBtn: $('[data-toggle-massage]'),
      demoMsg: $('[data-demo-msg]'),
      demoToggle: $('[data-demo-toggle]'),
      hotspots: [...root.querySelectorAll('[data-hotspot]')],
      popover: $('[data-popover]'),
      popEyebrow: $('[data-pop-eyebrow]'),
      popTitle: $('[data-pop-title]'),
      popDesc: $('[data-pop-desc]'),
      popLink: $('[data-pop-link]'),
      popClose: $('[data-pop-close]'),
      // Lighting & floor
      ledCone: svg.querySelector('#ha-led-cone'),
      ledStrip: svg.querySelector('#ha-led-strip'),
      floorShadow: svg.querySelector('#ha-floor-shadow'),
      // Far chassis
      farLegLeftOuter: svg.querySelector('#ha-far-leg-left-outer'),
      farLegLeftInner: svg.querySelector('#ha-far-leg-left-inner'),
      farLegRightOuter: svg.querySelector('#ha-far-leg-right-outer'),
      farLegRightInner: svg.querySelector('#ha-far-leg-right-inner'),
      farScissorA: svg.querySelector('#ha-far-scissor-a'),
      farScissorB: svg.querySelector('#ha-far-scissor-b'),
      farSubframe: svg.querySelector('#ha-far-subframe'),
      farDeckNeck: svg.querySelector('#ha-far-deck-neck'),
      farDeckBack: svg.querySelector('#ha-far-deck-back'),
      farDeckSeat: svg.querySelector('#ha-far-deck-seat'),
      farDeckThigh: svg.querySelector('#ha-far-deck-thigh'),
      farDeckCalf: svg.querySelector('#ha-far-deck-calf'),
      slats: [...svg.querySelectorAll('[data-slat]')],
      // Actuators & motors
      motorBoxBack: svg.querySelector('#ha-motor-box-back'),
      motorBoxFoot: svg.querySelector('#ha-motor-box-foot'),
      actBackCyl: svg.querySelector('#ha-act-back-cyl'),
      actBackRod: svg.querySelector('#ha-act-back-rod'),
      actFootCyl: svg.querySelector('#ha-act-foot-cyl'),
      actFootRod: svg.querySelector('#ha-act-foot-rod'),
      // Near chassis
      scissorA: svg.querySelector('#ha-scissor-a'),
      scissorB: svg.querySelector('#ha-scissor-b'),
      legLeftOuter: svg.querySelector('#ha-leg-left-outer'),
      legLeftInner: svg.querySelector('#ha-leg-left-inner'),
      legRightOuter: svg.querySelector('#ha-leg-right-outer'),
      legRightInner: svg.querySelector('#ha-leg-right-inner'),
      subframeFascia: svg.querySelector('#ha-subframe-fascia'),
      subframeTop: svg.querySelector('#ha-subframe-top'),
      deckNeck: svg.querySelector('#ha-deck-neck'),
      deckBack: svg.querySelector('#ha-deck-back'),
      deckSeat: svg.querySelector('#ha-deck-seat'),
      deckThigh: svg.querySelector('#ha-deck-thigh'),
      deckCalf: svg.querySelector('#ha-deck-calf'),
      pivots: [...svg.querySelectorAll('[data-pivot]')],
      retainerBar: svg.querySelector('#ha-retainer-bar'),
      // 3D mattress & pillow
      mattressTopPlane: svg.querySelector('#ha-mattress-top-plane'),
      mattressQuilts: svg.querySelector('#ha-mattress-quilts'),
      mattressCapBase: svg.querySelector('#ha-mattress-cap-base'),
      mattressCapTop: svg.querySelector('#ha-mattress-cap-top'),
      mattressBase: svg.querySelector('#ha-mattress-base'),
      mattressGussetStitches: svg.querySelector('#ha-mattress-gusset-stitches'),
      mattressTop: svg.querySelector('#ha-mattress-top'),
      mattressPiping: svg.querySelector('#ha-mattress-piping'),
      pillowSide: svg.querySelector('#ha-pillow-side'),
      pillowTop: svg.querySelector('#ha-pillow-top'),
      mattressXrayTop: svg.querySelector('#ha-mattress-xray-top'),
      mattressXray: svg.querySelector('#ha-mattress-xray'),
      // Indicators
      angleBackArc: svg.querySelector('#ha-angle-back-arc'),
      angleBackTxt: svg.querySelector('#ha-angle-back-txt'),
      angleFootArc: svg.querySelector('#ha-angle-foot-arc'),
      angleFootTxt: svg.querySelector('#ha-angle-foot-txt'),
      liftRuleLine: svg.querySelector('#ha-lift-rule-line'),
      liftRuleTxt: svg.querySelector('#ha-lift-rule-txt'),
      massageLumbar: svg.querySelector('#ha-massage-lumbar'),
      massageFoot: svg.querySelector('#ha-massage-foot'),
    };

    const hotspotSpots = {};
    els.hotspots.forEach((btn) => {
      hotspotSpots[btn.dataset.hotspot] = btn;
    });

    const current = prefersReducedMotion
      ? { head: 32, foot: 34, lift: 0 }
      : { head: 4, foot: 2, lift: 0 };
    const target = { head: 32, foot: 34, lift: 0 };

    // 2.5D isometric extrusion offsets (far side = near + (DX, DY))
    const DX = 42;
    const DY = -24;
    const DEG = Math.PI / 180;
    const VB_X = 0;
    const VB_Y = 16;
    const VB_W = 860;
    const VB_H = 392;

    let rafId = null;
    let autoDemo = !prefersReducedMotion;
    let demoIdx = 0;
    let demoTimer = null;

    function fmt(n) {
      return n.toFixed(1);
    }

    function setLine(el, x1, y1, x2, y2) {
      if (!el) return;
      el.setAttribute('x1', fmt(x1));
      el.setAttribute('y1', fmt(y1));
      el.setAttribute('x2', fmt(x2));
      el.setAttribute('y2', fmt(y2));
    }

    function placeHotspot(key, svgX, svgY) {
      const btn = hotspotSpots[key];
      if (!btn) return;
      const leftPct = ((svgX - VB_X) / VB_W) * 100;
      const topPct = ((svgY - VB_Y) / VB_H) * 100;
      btn.style.left = `${leftPct.toFixed(2)}%`;
      btn.style.top = `${topPct.toFixed(2)}%`;
    }

    function normAvg(nx1, ny1, nx2, ny2) {
      const sx = nx1 + nx2;
      const sy = ny1 + ny2;
      const len = Math.hypot(sx, sy) || 1;
      return { nx: sx / len, ny: sy / len };
    }

    function smoothPoly(pts) {
      if (!pts.length) return '';
      let d = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2;
        d += ` Q ${fmt(p0.x)} ${fmt(p0.y)} ${fmt(mx)} ${fmt(my)}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${fmt(last.x)} ${fmt(last.y)}`;
      return d;
    }

    function closedBand(upper, lower) {
      const upD = smoothPoly(upper);
      const revLow = [...lower].reverse();
      const lowD = smoothPoly(revLow).replace(/^M\s+[\d.-]+\s+[\d.-]+/, `L ${fmt(revLow[0].x)} ${fmt(revLow[0].y)}`);
      return `${upD} ${lowD} Z`;
    }

    function computePose(headDeg, footDeg, liftPx) {
      const floorY = 382;
      const yBase = 318 - liftPx;
      const backHingeX = 310;
      const seatEndX = 444;

      const hr = headDeg * DEG;
      const backLen = 172;
      const shoulderX = backHingeX - Math.cos(hr) * backLen;
      const shoulderY = yBase - Math.sin(hr) * backLen;

      const neckDeg = headDeg * 1.15;
      const nr = neckDeg * DEG;
      const neckLen = 56;
      const headTipX = shoulderX - Math.cos(nr) * neckLen;
      const headTipY = shoulderY - Math.sin(nr) * neckLen;

      const fr = footDeg * DEG;
      const thighLen = 128;
      const kneeX = seatEndX + Math.cos(fr) * thighLen;
      const kneeY = yBase - Math.sin(fr) * thighLen;

      const calfAngle = Math.max(-22, -footDeg * 0.52);
      const cr = calfAngle * DEG;
      const calfLen = 132;
      const footTipX = kneeX + Math.cos(cr) * calfLen;
      const footTipY = kneeY - Math.sin(cr) * calfLen;

      // 1. Floor shadow & volumetric LED glow cone
      const subL = 134;
      const subR = 686;
      const subY = yBase + 10;
      if (els.ledCone) {
        els.ledCone.setAttribute(
          'points',
          `${subL + 14},${fmt(subY + 6)} ${subR - 14},${fmt(subY + 6)} ${subR + 58},${floorY} ${subL - 36},${floorY}`
        );
      }
      if (els.floorShadow) {
        els.floorShadow.setAttribute('rx', fmt(312 + liftPx * 0.45));
      }

      // 2. Far-side chassis (legs, scissor, subframe, deck)
      const farFloorY = floorY + DY;
      const farYBase = yBase + DY;
      const farMidY = (farYBase + farFloorY) / 2;
      const legLX = 200;
      const legRX = 620;

      setLine(els.farLegLeftOuter, legLX + DX, farFloorY, legLX + DX, farMidY + 5);
      setLine(els.farLegLeftInner, legLX + DX, farMidY + 10, legLX + DX, farYBase + 10);
      setLine(els.farLegRightOuter, legRX + DX, farFloorY, legRX + DX, farMidY + 5);
      setLine(els.farLegRightInner, legRX + DX, farMidY + 10, legRX + DX, farYBase + 10);

      setLine(els.farScissorA, 325 + DX, farFloorY - 2, 495 + DX, farYBase + 11);
      setLine(els.farScissorB, 495 + DX, farFloorY - 2, 325 + DX, farYBase + 11);
      setLine(els.farSubframe, subL + DX, subY + DY, subR + DX, subY + DY);

      setLine(els.farDeckNeck, headTipX + DX, headTipY + DY, shoulderX + DX, shoulderY + DY);
      setLine(els.farDeckBack, shoulderX + DX, shoulderY + DY, backHingeX + DX, farYBase);
      setLine(els.farDeckSeat, backHingeX + DX, farYBase, seatEndX + DX, farYBase);
      setLine(els.farDeckThigh, seatEndX + DX, farYBase, kneeX + DX, kneeY + DY);
      setLine(els.farDeckCalf, kneeX + DX, kneeY + DY, footTipX + DX, footTipY + DY);

      // 3. Cross-slats bridging near & far deck spines
      const slatAnchors = [
        { x: headTipX + (shoulderX - headTipX) * 0.55, y: headTipY + (shoulderY - headTipY) * 0.55 },
        { x: shoulderX + (backHingeX - shoulderX) * 0.35, y: shoulderY + (yBase - shoulderY) * 0.35 },
        { x: shoulderX + (backHingeX - shoulderX) * 0.72, y: shoulderY + (yBase - shoulderY) * 0.72 },
        { x: (backHingeX + seatEndX) / 2, y: yBase },
        { x: seatEndX + (kneeX - seatEndX) * 0.45, y: yBase + (kneeY - yBase) * 0.45 },
        { x: seatEndX + (kneeX - seatEndX) * 0.88, y: yBase + (kneeY - yBase) * 0.88 },
        { x: kneeX + (footTipX - kneeX) * 0.65, y: kneeY + (footTipY - kneeY) * 0.65 },
      ];
      slatAnchors.forEach((pt, idx) => {
        setLine(els.slats[idx], pt.x, pt.y, pt.x + DX, pt.y + DY);
      });

      // 4. Center 3D Linear Actuators & Motor Gearbox Housings
      const midOffX = DX * 0.5;
      const midOffY = DY * 0.5;
      const backMotorAnchorX = 358 + midOffX;
      const backMotorAnchorY = yBase + 15 + midOffY;
      const backArmPinX = backHingeX - Math.cos(hr) * 90 + midOffX;
      const backArmPinY = yBase - Math.sin(hr) * 90 + 4 + midOffY;
      const bdx = backArmPinX - backMotorAnchorX;
      const bdy = backArmPinY - backMotorAnchorY;
      const bdist = Math.hypot(bdx, bdy) || 1;
      const bCylEndX = backMotorAnchorX + (bdx / bdist) * Math.min(70, bdist * 0.58);
      const bCylEndY = backMotorAnchorY + (bdy / bdist) * Math.min(70, bdist * 0.58);

      if (els.motorBoxBack) {
        els.motorBoxBack.setAttribute('x', fmt(backMotorAnchorX - 16));
        els.motorBoxBack.setAttribute('y', fmt(backMotorAnchorY - 9));
      }
      setLine(els.actBackCyl, backMotorAnchorX, backMotorAnchorY, bCylEndX, bCylEndY);
      setLine(els.actBackRod, bCylEndX, bCylEndY, backArmPinX, backArmPinY);

      const footMotorAnchorX = 402 + midOffX;
      const footMotorAnchorY = yBase + 15 + midOffY;
      const footArmPinX = seatEndX + Math.cos(fr) * 84 + midOffX;
      const footArmPinY = yBase - Math.sin(fr) * 84 + 4 + midOffY;
      const fdx = footArmPinX - footMotorAnchorX;
      const fdy = footArmPinY - footMotorAnchorY;
      const fdist = Math.hypot(fdx, fdy) || 1;
      const fCylEndX = footMotorAnchorX + (fdx / fdist) * Math.min(66, fdist * 0.56);
      const fCylEndY = footMotorAnchorY + (fdy / fdist) * Math.min(66, fdist * 0.56);

      if (els.motorBoxFoot) {
        els.motorBoxFoot.setAttribute('x', fmt(footMotorAnchorX - 15));
        els.motorBoxFoot.setAttribute('y', fmt(footMotorAnchorY - 9));
      }
      setLine(els.actFootCyl, footMotorAnchorX, footMotorAnchorY, fCylEndX, fCylEndY);
      setLine(els.actFootRod, fCylEndX, fCylEndY, footArmPinX, footArmPinY);

      // 5. Near-side scissor & telescoping legs + beveled subframe + LED strip
      const nearMidY = (yBase + floorY) / 2;
      setLine(els.scissorA, 325, floorY - 2, 495, yBase + 12);
      setLine(els.scissorB, 495, floorY - 2, 325, yBase + 12);
      setLine(els.legLeftOuter, legLX, floorY, legLX, nearMidY + 5);
      setLine(els.legLeftInner, legLX, nearMidY + 10, legLX, yBase + 10);
      setLine(els.legRightOuter, legRX, floorY, legRX, nearMidY + 5);
      setLine(els.legRightInner, legRX, nearMidY + 10, legRX, yBase + 10);

      if (els.subframeFascia) {
        els.subframeFascia.setAttribute(
          'points',
          `${subL},${fmt(subY)} ${subR},${fmt(subY)} ${subR + DX},${fmt(subY + DY)} ${subR + DX},${fmt(subY + DY + 13)} ${subR},${fmt(subY + 13)} ${subL},${fmt(subY + 13)}`
        );
      }
      if (els.subframeTop) {
        els.subframeTop.setAttribute(
          'points',
          `${subL},${fmt(subY)} ${subR},${fmt(subY)} ${subR + DX},${fmt(subY + DY)} ${subL + DX},${fmt(subY + DY)}`
        );
      }
      setLine(els.ledStrip, subL + 10, subY + 13, subR - 10, subY + 13);

      // 6. Near deck steel beams & machined pivot pins
      setLine(els.deckNeck, headTipX, headTipY, shoulderX, shoulderY);
      setLine(els.deckBack, shoulderX, shoulderY, backHingeX, yBase);
      setLine(els.deckSeat, backHingeX, yBase, seatEndX, yBase);
      setLine(els.deckThigh, seatEndX, yBase, kneeX, kneeY);
      setLine(els.deckCalf, kneeX, kneeY, footTipX, footTipY);

      const pivotPts = [
        [shoulderX, shoulderY],
        [backHingeX, yBase],
        [seatEndX, yBase],
        [kneeX, kneeY],
      ];
      pivotPts.forEach(([px, py], i) => {
        const p = els.pivots[i];
        if (!p) return;
        p.setAttribute('cx', fmt(px));
        p.setAttribute('cy', fmt(py));
      });

      // 7. 3D U-shaped chrome mattress retainer bar wrapping near -> far
      const retNx = Math.sin(cr);
      const retNy = Math.cos(cr);
      const rNearBaseX = footTipX - Math.cos(cr) * 8;
      const rNearBaseY = footTipY + Math.sin(cr) * 8;
      const rNearTopX = rNearBaseX - retNx * 30;
      const rNearTopY = rNearBaseY - retNy * 30;
      const rFarTopX = rNearTopX + DX * 0.72;
      const rFarTopY = rNearTopY + DY * 0.72;
      const rFarBaseX = rNearBaseX + DX * 0.72;
      const rFarBaseY = rNearBaseY + DY * 0.72;
      if (els.retainerBar) {
        els.retainerBar.setAttribute(
          'd',
          `M ${fmt(rNearBaseX)} ${fmt(rNearBaseY)} L ${fmt(rNearTopX)} ${fmt(rNearTopY)} L ${fmt(rFarTopX)} ${fmt(rFarTopY)} L ${fmt(rFarBaseX)} ${fmt(rFarBaseY)}`
        );
      }

      // 8. 3D Sculpted Hybrid Smart Mattress + Contoured Pillow
      const nNeck = { nx: Math.sin(nr), ny: -Math.cos(nr) };
      const nBack = { nx: Math.sin(hr), ny: -Math.cos(hr) };
      const nSeat = { nx: 0, ny: -1 };
      const nThigh = { nx: -Math.sin(fr), ny: -Math.cos(fr) };
      const nCalf = { nx: -Math.sin(cr), ny: -Math.cos(cr) };

      const nShoulder = normAvg(nNeck.nx, nNeck.ny, nBack.nx, nBack.ny);
      const nBackHinge = normAvg(nBack.nx, nBack.ny, nSeat.nx, nSeat.ny);
      const nSeatEnd = normAvg(nSeat.nx, nSeat.ny, nThigh.nx, nThigh.ny);
      const nKnee = normAvg(nThigh.nx, nThigh.ny, nCalf.nx, nCalf.ny);

      const spine = [
        { x: headTipX + Math.cos(nr) * 4, y: headTipY + Math.sin(nr) * 4, ...nNeck },
        { x: shoulderX, y: shoulderY, ...nShoulder },
        { x: backHingeX, y: yBase, ...nBackHinge },
        { x: (backHingeX + seatEndX) / 2, y: yBase, ...nSeat },
        { x: seatEndX, y: yBase, ...nSeatEnd },
        { x: kneeX, y: kneeY, ...nKnee },
        { x: footTipX - Math.cos(cr) * 14, y: footTipY + Math.sin(cr) * 14, ...nCalf },
      ];

      const botFront = spine.map((p) => ({ x: p.x + p.nx * 5, y: p.y + p.ny * 5 }));
      const midFront = spine.map((p) => ({ x: p.x + p.nx * 35, y: p.y + p.ny * 35 }));
      const topFront = spine.map((p) => ({ x: p.x + p.nx * 51, y: p.y + p.ny * 51 }));
      const topBack = topFront.map((p) => ({ x: p.x + DX, y: p.y + DY }));

      // Front border + front top plush band + 3D top plane
      if (els.mattressBase) els.mattressBase.setAttribute('d', closedBand(midFront, botFront));
      if (els.mattressTop) els.mattressTop.setAttribute('d', closedBand(topFront, midFront));
      if (els.mattressTopPlane) els.mattressTopPlane.setAttribute('d', closedBand(topBack, topFront));

      // 3D right (foot) end-cap
      const bfLast = botFront[botFront.length - 1];
      const mfLast = midFront[midFront.length - 1];
      const tfLast = topFront[topFront.length - 1];
      if (els.mattressCapBase) {
        els.mattressCapBase.setAttribute(
          'points',
          `${fmt(bfLast.x)},${fmt(bfLast.y)} ${fmt(mfLast.x)},${fmt(mfLast.y)} ${fmt(mfLast.x + DX)},${fmt(mfLast.y + DY)} ${fmt(bfLast.x + DX)},${fmt(bfLast.y + DY)}`
        );
      }
      if (els.mattressCapTop) {
        els.mattressCapTop.setAttribute(
          'points',
          `${fmt(mfLast.x)},${fmt(mfLast.y)} ${fmt(tfLast.x)},${fmt(tfLast.y)} ${fmt(tfLast.x + DX)},${fmt(tfLast.y + DY)} ${fmt(mfLast.x + DX)},${fmt(mfLast.y + DY)}`
        );
      }

      // Signature champagne piping along midFront and wrapping foot cap
      if (els.mattressPiping) {
        els.mattressPiping.setAttribute(
          'd',
          `${smoothPoly(midFront)} L ${fmt(mfLast.x + DX)} ${fmt(mfLast.y + DY)}`
        );
      }

      // 3D transverse quilting seams on top plane (indices 1..5)
      if (els.mattressQuilts) {
        const seamD = [1, 2, 3, 4, 5]
          .map((idx) => {
            const pf = topFront[idx];
            const pb = topBack[idx];
            return `M ${fmt(pf.x)} ${fmt(pf.y)} L ${fmt(pb.x)} ${fmt(pb.y)}`;
          })
          .join(' ');
        els.mattressQuilts.setAttribute('d', seamD);
      }

      // Vertical tailored gusset stitches along front charcoal border
      if (els.mattressGussetStitches) {
        const stD = [1, 2, 3, 4, 5]
          .map((idx) => {
            const pm = midFront[idx];
            const pb = botFront[idx];
            return `M ${fmt(pm.x)} ${fmt(pm.y + 1)} L ${fmt(pb.x)} ${fmt(pb.y - 1)}`;
          })
          .join(' ');
        els.mattressGussetStitches.setAttribute('d', stD);
      }

      // 3D Articulated Luxury Head Pillow riding cleanly on segment 0 -> 1
      const pf0 = topFront[0];
      const pf1 = topFront[1];
      const pLerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      const pilA = pLerp(pf0, pf1, 0.1);
      const pilB = pLerp(pf0, pf1, 0.85);
      const pilH = 16;
      const pilALift = { x: pilA.x + nNeck.nx * pilH, y: pilA.y + nNeck.ny * pilH };
      const pilBLift = { x: pilB.x + nShoulder.nx * pilH, y: pilB.y + nShoulder.ny * pilH };
      const pilDepthX = DX * 0.78;
      const pilDepthY = DY * 0.78;
      const pilInsetX = DX * 0.1;
      const pilInsetY = DY * 0.1;

      const pFrontA = { x: pilA.x + pilInsetX, y: pilA.y + pilInsetY };
      const pFrontB = { x: pilB.x + pilInsetX, y: pilB.y + pilInsetY };
      const pCrownA = { x: pilALift.x + pilInsetX, y: pilALift.y + pilInsetY };
      const pCrownB = { x: pilBLift.x + pilInsetX, y: pilBLift.y + pilInsetY };
      const pBackA = { x: pCrownA.x + pilDepthX, y: pCrownA.y + pilDepthY };
      const pBackB = { x: pCrownB.x + pilDepthX, y: pCrownB.y + pilDepthY };
      const pMidTop = {
        x: (pCrownA.x + pCrownB.x) / 2 + nNeck.nx * 5,
        y: (pCrownA.y + pCrownB.y) / 2 + nNeck.ny * 5,
      };
      const pMidBack = {
        x: (pBackA.x + pBackB.x) / 2 + nNeck.nx * 5,
        y: (pBackA.y + pBackB.y) / 2 + nNeck.ny * 5,
      };

      if (els.pillowSide) {
        els.pillowSide.setAttribute(
          'd',
          `M ${fmt(pFrontA.x)} ${fmt(pFrontA.y)} Q ${fmt(pCrownA.x)} ${fmt(pCrownA.y)} ${fmt(pMidTop.x)} ${fmt(pMidTop.y)} Q ${fmt(pCrownB.x)} ${fmt(pCrownB.y)} ${fmt(pFrontB.x)} ${fmt(pFrontB.y)} Z`
        );
      }
      if (els.pillowTop) {
        els.pillowTop.setAttribute(
          'd',
          `M ${fmt(pCrownA.x)} ${fmt(pCrownA.y)} Q ${fmt(pMidTop.x)} ${fmt(pMidTop.y)} ${fmt(pCrownB.x)} ${fmt(pCrownB.y)} L ${fmt(pBackB.x)} ${fmt(pBackB.y)} Q ${fmt(pMidBack.x)} ${fmt(pMidBack.y)} ${fmt(pBackA.x)} ${fmt(pBackA.y)} Z`
        );
      }

      // 3D X-Ray blueprint wireframes
      if (els.mattressXray) els.mattressXray.setAttribute('d', closedBand(topFront, botFront));
      if (els.mattressXrayTop) els.mattressXrayTop.setAttribute('d', closedBand(topBack, topFront));

      // 9. Live angle arcs & Hi-Low rule
      if (headDeg > 2) {
        const r = 46;
        const ax = backHingeX - r;
        const ay = yBase;
        const bx = backHingeX - Math.cos(hr) * r;
        const by = yBase - Math.sin(hr) * r;
        els.angleBackArc.setAttribute('d', `M ${fmt(ax)} ${fmt(ay)} A ${r} ${r} 0 0 1 ${fmt(bx)} ${fmt(by)}`);
        els.angleBackArc.style.opacity = '0.9';
        els.angleBackTxt.textContent = `${Math.round(headDeg)}°`;
        els.angleBackTxt.setAttribute('x', fmt(backHingeX - 78));
        els.angleBackTxt.setAttribute('y', fmt(yBase - Math.sin(hr * 0.5) * 44 - 10));
        els.angleBackTxt.style.opacity = '1';
      } else {
        els.angleBackArc.style.opacity = '0';
        els.angleBackTxt.style.opacity = '0';
      }

      if (footDeg > 2) {
        const r = 42;
        const ax = seatEndX + r;
        const ay = yBase;
        const bx = seatEndX + Math.cos(fr) * r;
        const by = yBase - Math.sin(fr) * r;
        els.angleFootArc.setAttribute('d', `M ${fmt(ax)} ${fmt(ay)} A ${r} ${r} 0 0 0 ${fmt(bx)} ${fmt(by)}`);
        els.angleFootArc.style.opacity = '0.9';
        els.angleFootTxt.textContent = `${Math.round(footDeg)}°`;
        els.angleFootTxt.setAttribute('x', fmt(seatEndX + 56));
        els.angleFootTxt.setAttribute('y', fmt(yBase - Math.sin(fr * 0.5) * 38 - 8));
        els.angleFootTxt.style.opacity = '1';
      } else {
        els.angleFootArc.style.opacity = '0';
        els.angleFootTxt.style.opacity = '0';
      }

      const cmHeight = Math.round(39 + (liftPx / 44) * 30);
      els.liftRuleLine.setAttribute('y1', fmt(subY));
      els.liftRuleLine.setAttribute('y2', floorY);
      els.liftRuleTxt.setAttribute('y', fmt((subY + floorY) / 2 + 4));
      els.liftRuleTxt.textContent = `${cmHeight} cm`;

      // Massage pulse indicators track lumbar & calf 3D top surface
      const lumX = (backHingeX + shoulderX) / 2 + DX * 0.45;
      const lumY = (yBase + shoulderY) / 2 - 22 + DY * 0.45;
      if (els.massageLumbar) els.massageLumbar.setAttribute('transform', `translate(${fmt(lumX)}, ${fmt(lumY)})`);
      const calfMidX = (kneeX + footTipX) / 2 + DX * 0.45;
      const calfMidY = (kneeY + footTipY) / 2 - 22 + DY * 0.45;
      if (els.massageFoot) els.massageFoot.setAttribute('transform', `translate(${fmt(calfMidX)}, ${fmt(calfMidY)})`);

      // Live-tracking hotspot positions
      placeHotspot('steel', backMotorAnchorX + 24, yBase + 6);
      placeHotspot('ups', legRX - 10, subY + 4);
      placeHotspot('addons', (shoulderX + backHingeX) / 2 + 6, (shoulderY + yBase) / 2 - 18);
      placeHotspot('mattress', kneeX - 18 + DX * 0.45, kneeY - 46 + DY * 0.45);

      if (els.hudHead) els.hudHead.textContent = `${Math.round(headDeg)}°`;
      if (els.hudFoot) els.hudFoot.textContent = `${Math.round(footDeg)}°`;
      if (els.hudLift) els.hudLift.textContent = `${cmHeight} cm`;
    }

    let lastTickTs = 0;
    function tick(now) {
      const dt = lastTickTs ? Math.min(0.05, Math.max(0.001, (now - lastTickTs) / 1000)) : 0.016;
      lastTickTs = now;
      const alpha = 1 - Math.exp(-9.5 * dt);

      const dh = target.head - current.head;
      const df = target.foot - current.foot;
      const dl = target.lift - current.lift;

      if (Math.abs(dh) < 0.04 && Math.abs(df) < 0.04 && Math.abs(dl) < 0.04) {
        current.head = target.head;
        current.foot = target.foot;
        current.lift = target.lift;
        computePose(current.head, current.foot, current.lift);
        rafId = null;
        lastTickTs = 0;
        return;
      }

      current.head += dh * alpha;
      current.foot += df * alpha;
      current.lift += dl * alpha;
      computePose(current.head, current.foot, current.lift);
      rafId = requestAnimationFrame(tick);
    }

    function scheduleTick() {
      if (prefersReducedMotion) {
        current.head = target.head;
        current.foot = target.foot;
        current.lift = target.lift;
        computePose(current.head, current.foot, current.lift);
        return;
      }
      if (!rafId) {
        lastTickTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    const vernierUpdaters = [];
    function initVernierScrubber(inputEl, detents, onValue) {
      if (!inputEl || !inputEl.parentNode) return;
      const min = Number(inputEl.min || 0);
      const max = Number(inputEl.max || 100);
      const span = Math.max(1, max - min);

      const wrap = document.createElement('div');
      wrap.className = 'dg-vernier';
      wrap.setAttribute('data-dg-vernier', '');

      const fill = document.createElement('div');
      fill.className = 'dg-vernier-fill';

      const ticks = document.createElement('div');
      ticks.className = 'dg-vernier-ticks';
      const step = span > 50 ? 2 : 1;
      for (let v = min; v <= max; v += step) {
        const tick = document.createElement('span');
        const isDetent = detents.includes(v);
        const isMajor = v % 5 === 0;
        tick.className = 'dg-vernier-tick' + (isMajor ? ' is-major' : '') + (isDetent ? ' is-detent' : '');
        tick.style.left = `${(((v - min) / span) * 100).toFixed(2)}%`;
        ticks.appendChild(tick);
      }
      detents.forEach((d) => {
        if (d >= min && d <= max && (d - min) % step !== 0) {
          const tick = document.createElement('span');
          tick.className = 'dg-vernier-tick is-detent';
          tick.style.left = `${(((d - min) / span) * 100).toFixed(2)}%`;
          ticks.appendChild(tick);
        }
      });

      const needle = document.createElement('div');
      needle.className = 'dg-vernier-needle';

      inputEl.parentNode.insertBefore(wrap, inputEl);
      wrap.append(fill, ticks, needle, inputEl);

      const updateVisual = (val, snapped = false) => {
        const pct = Math.max(0, Math.min(100, ((val - min) / span) * 100));
        fill.style.width = `${pct.toFixed(2)}%`;
        needle.style.left = `calc(10px + (100% - 20px) * ${(pct / 100).toFixed(4)})`;
        wrap.classList.toggle('is-snapped', Boolean(snapped));
      };

      const scrubFromClientX = (clientX) => {
        const rect = wrap.getBoundingClientRect();
        const innerW = Math.max(1, rect.width - 20);
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left - 10) / innerW));
        let val = Math.round(min + ratio * span);
        let snapped = false;
        for (const d of detents) {
          if (Math.abs(val - d) <= 1.8) {
            val = d;
            snapped = true;
            break;
          }
        }
        inputEl.value = String(val);
        updateVisual(val, snapped);
        onValue(val);
      };

      wrap.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        wrap.classList.add('is-dragging');
        if (wrap.setPointerCapture) wrap.setPointerCapture(e.pointerId);
        scrubFromClientX(e.clientX);
      });

      wrap.addEventListener('pointermove', (e) => {
        if (!wrap.classList.contains('is-dragging')) return;
        scrubFromClientX(e.clientX);
      });

      const endDrag = () => wrap.classList.remove('is-dragging', 'is-snapped');
      wrap.addEventListener('pointerup', endDrag);
      wrap.addEventListener('pointercancel', endDrag);

      vernierUpdaters.push(() => {
        const v = Number(inputEl.value || min);
        updateVisual(v, detents.includes(Math.round(v)));
      });
      updateVisual(Number(inputEl.value || min), detents.includes(Number(inputEl.value || min)));
    }

    initVernierScrubber(els.headSlider, [0, 14, 32, 58], (val) => {
      stopAutoDemo();
      target.head = val;
      if (els.headVal) els.headVal.textContent = `${Math.round(target.head)}°`;
      if (els.hudRef) els.hudRef.textContent = 'Custom OEM Angle Profile';
      els.presetBtns.forEach((b) => b.classList.remove('active'));
      scheduleTick();
    });

    initVernierScrubber(els.footSlider, [0, 18, 28, 34], (val) => {
      stopAutoDemo();
      target.foot = val;
      if (els.footVal) els.footVal.textContent = `${Math.round(target.foot)}°`;
      if (els.hudRef) els.hudRef.textContent = 'Custom OEM Angle Profile';
      els.presetBtns.forEach((b) => b.classList.remove('active'));
      scheduleTick();
    });

    function syncSlidersFromTarget() {
      if (els.headSlider) els.headSlider.value = String(Math.round(target.head));
      if (els.footSlider) els.footSlider.value = String(Math.round(target.foot));
      if (els.headVal) els.headVal.textContent = `${Math.round(target.head)}°`;
      if (els.footVal) els.footVal.textContent = `${Math.round(target.foot)}°`;
      vernierUpdaters.forEach((fn) => fn());
    }

    function setModeState(btn, clsName, on) {
      if (btn) btn.setAttribute('aria-pressed', String(Boolean(on)));
      stage.classList.toggle(clsName, Boolean(on));
    }

    function restartPresetProgress(activeBtn) {
      if (!activeBtn) return;
      const bar = activeBtn.querySelector('.hero-a-preset-progress');
      if (!bar) return;
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }

    function applyPreset(key) {
      const p = presets[key];
      if (!p) return;
      target.head = p.head;
      target.foot = p.foot;
      target.lift = p.lift;
      if (els.hudRef) els.hudRef.textContent = p.ref;
      let activeBtn = null;
      els.presetBtns.forEach((b) => {
        const isOn = b.dataset.preset === key;
        b.classList.toggle('active', isOn);
        if (isOn) activeBtn = b;
      });
      if (autoDemo && activeBtn) restartPresetProgress(activeBtn);
      syncSlidersFromTarget();
      scheduleTick();
    }

    function stopAutoDemo(reason = 'Interactive Mode · You have control of angles, X-Ray & presets') {
      if (!autoDemo) {
        if (els.demoMsg) els.demoMsg.textContent = reason;
        return;
      }
      autoDemo = false;
      clearInterval(demoTimer);
      demoTimer = null;
      stage.classList.remove('is-auto-demo');
      if (els.demoMsg) els.demoMsg.textContent = reason;
      if (els.demoToggle) {
        els.demoToggle.textContent = '▶ Replay Demo';
        els.demoToggle.setAttribute('aria-pressed', 'false');
      }
    }

    function runDemoStep(idx) {
      demoIdx = (idx + demoSequence.length) % demoSequence.length;
      const step = demoSequence[demoIdx];
      setModeState(els.xrayBtn, 'is-xray', step.xray);
      setModeState(els.ledBtn, 'is-led-on', step.led);
      setModeState(els.massageBtn, 'is-massage-on', step.massage);
      if (els.demoMsg) els.demoMsg.textContent = step.msg;
      applyPreset(step.preset);
    }

    function startAutoDemo() {
      if (prefersReducedMotion) return;
      clearInterval(demoTimer);
      autoDemo = true;
      stage.classList.add('is-auto-demo');
      if (els.demoToggle) {
        els.demoToggle.textContent = '⏸ Pause Demo';
        els.demoToggle.setAttribute('aria-pressed', 'true');
      }
      runDemoStep(demoIdx);
      demoTimer = setInterval(() => runDemoStep(demoIdx + 1), 3800);
    }

    els.presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoDemo();
        applyPreset(btn.dataset.preset);
      });
    });

    if (els.headSlider) {
      els.headSlider.addEventListener('input', () => {
        stopAutoDemo();
        target.head = Number(els.headSlider.value);
        if (els.headVal) els.headVal.textContent = `${Math.round(target.head)}°`;
        if (els.hudRef) els.hudRef.textContent = 'Custom OEM Angle Profile';
        els.presetBtns.forEach((b) => b.classList.remove('active'));
        scheduleTick();
      });
    }

    if (els.footSlider) {
      els.footSlider.addEventListener('input', () => {
        stopAutoDemo();
        target.foot = Number(els.footSlider.value);
        if (els.footVal) els.footVal.textContent = `${Math.round(target.foot)}°`;
        if (els.hudRef) els.hudRef.textContent = 'Custom OEM Angle Profile';
        els.presetBtns.forEach((b) => b.classList.remove('active'));
        scheduleTick();
      });
    }

    function bindModeToggle(btn, clsName) {
      if (!btn) return;
      btn.addEventListener('click', () => {
        stopAutoDemo();
        const on = btn.getAttribute('aria-pressed') !== 'true';
        setModeState(btn, clsName, on);
      });
    }

    bindModeToggle(els.xrayBtn, 'is-xray');
    bindModeToggle(els.ledBtn, 'is-led-on');
    bindModeToggle(els.massageBtn, 'is-massage-on');

    if (els.demoToggle) {
      els.demoToggle.addEventListener('click', () => {
        if (autoDemo) {
          stopAutoDemo('Demo Paused · Click any mode or drag sliders to explore');
        } else {
          demoIdx = (demoIdx + 1) % demoSequence.length;
          startAutoDemo();
        }
      });
    }

    function closePopover() {
      if (els.popover) els.popover.hidden = true;
      els.hotspots.forEach((h) => h.classList.remove('active'));
    }

    els.hotspots.forEach((spot) => {
      spot.addEventListener('click', (e) => {
        e.stopPropagation();
        stopAutoDemo();
        const key = spot.dataset.hotspot;
        const data = hotspotsData[key];
        if (!data || !els.popover) return;
        const already = spot.classList.contains('active') && !els.popover.hidden;
        closePopover();
        if (already) return;
        spot.classList.add('active');
        els.popEyebrow.textContent = data.eyebrow;
        els.popTitle.textContent = data.title;
        els.popDesc.textContent = data.desc;
        els.popLink.href = data.href;
        els.popLink.textContent = data.cta;
        els.popover.hidden = false;
      });
    });

    if (els.popClose) {
      els.popClose.addEventListener('click', closePopover);
    }

    document.addEventListener('click', (e) => {
      if (els.popover && !els.popover.hidden && !els.popover.contains(e.target)) {
        closePopover();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePopover();
    });

    // Initial articulation & guided Auto-Demo start
    syncSlidersFromTarget();
    computePose(current.head, current.foot, current.lift);
    if (prefersReducedMotion) {
      stage.classList.remove('is-auto-demo');
      if (els.demoMsg) els.demoMsg.textContent = 'Interactive Mode · Click presets or drag sliders';
      if (els.demoToggle) els.demoToggle.hidden = true;
    } else {
      setTimeout(() => startAutoDemo(), 160);
    }
  }

  initHeroA();
})();
