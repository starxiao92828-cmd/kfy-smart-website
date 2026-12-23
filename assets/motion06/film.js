(() => {
  'use strict';
  function consent() {
    try {
      const v = localStorage.getItem('kfy_analytics_consent');
      if (v === 'accepted' || v === 'rejected') return v === 'accepted';
    } catch {}
    try {
      return document.cookie.split(';').some(s => s.trim() === 'kfy_analytics_consent=accepted');
    } catch { return false; }
  }
  function mount(root, allowed, emit) {
    'use strict';
    if (!root || root.dataset.bound06) return;
    const playerBox = root.querySelector('.m06-screen');
    const id = playerBox.dataset.youtube;
    if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
    root.dataset.bound06 = 'true';
    const status = root.querySelector('.m06-status');
    const start = root.querySelector('.m06-launch');
    const choices = ['w','e','bf','quote','matrix','linkedin','facebook','youtube','youtube_watch'];
    const query = new URLSearchParams(location.search);
    const source = query.get('utm_source');
    const channel = ['linkedin','facebook','youtube'].includes(source)
      && query.get('utm_medium') === 'organic_social'
      && query.get('utm_campaign') === 'kfy_motion_s1'
      && query.get('utm_content') === 'v06_mechanism' ? source : 'other';
    const sent = new Set();
    let ranges = [], last = null, timer, player, loading;
    function resetCoverage() { last = null; ranges = []; }
    function push(type, pct, choice = 'none') {
      if (!allowed()) return;
      if (choice === 'none') {
        const key = type + pct;
        if (sent.has(key)) return;
        sent.add(key);
      }
      emit({event:'kfy_video_' + type, video_id:'v06_mechanism', video_placement:'guide_motor_location',
        motion_channel:channel, video_provider:'youtube', video_percent:pct, cta_id:choice});
    }
    function cover(a,b) {
      // Count the union of observed intervals. Replays cannot make up for skipped segments.
      ranges.push([a,b]);
      const merged = [];
      for (const r of ranges.sort((u,v) => u[0] - v[0])) {
        const prev = merged[merged.length - 1];
        if (prev && r[0] <= prev[1]) prev[1] = Math.max(prev[1],r[1]);
        else merged.push(r);
      }
      ranges = merged;
    }
    function sample(ended = false) {
      if (!allowed()) { resetCoverage(); return 0; }
      if (!ended && player.getPlayerState() !== 1) { last = null; return 0; }
      const duration = player.getDuration();
      const time = player.getCurrentTime();
      const rate = player.getPlaybackRate() || 1;
      if (!(Number.isFinite(duration) && duration > 0 && Number.isFinite(time))) return 0;
      const now = performance.now();
      if (!ended) push('start',0);
      if (last) {
        const wall = (now - last.now) / 1000;
        const delta = time - last.time;
        // The API emits no seek event. Break continuity at jumps and long polling gaps.
        if (wall > 0 && wall < 1.5 && delta > 0 && delta <= wall * Math.max(last.rate,rate) + .20) {
          cover(last.time,Math.min(duration,time));
        }
      }
      last = {now,time,rate};
      const pct = 100 * ranges.reduce((n,r)=> n + r[1] - r[0], 0) / duration;
      for (const n of [25,50,75]) if (pct >= n) push('progress',n);
      return pct;
    }
    function change(ev) {
      clearInterval(timer);
      player = ev.target;
      if (ev.data === 1) {
        status.textContent = '';
        last = null;
        sample();
        timer = setInterval(() => sample(), 200);
      } else {
        if (ev.data === 0 && sample(true) >= 95) push('complete',100);
        last = null;
      }
    }
    function fallback() {
      clearTimeout(loading);
      status.textContent = 'Having trouble playing? Use the YouTube link.';
    }
    function bind(frame) {
      if (frame.dataset.bound06 || !window.YT?.Player) return;
      frame.dataset.bound06 = 'true';
      new window.YT.Player(frame, {events:{
        onReady(ev) {
          clearTimeout(loading);
          status.textContent = '';
          player = ev.target;
          if (player.getPlayerState() === 1) change({data:1,target:player});
        },
        onStateChange:change,
        onError() { clearInterval(timer); last = null; fallback(); },
        onAutoplayBlocked() { status.textContent = 'Press play in the YouTube player.'; }
      }});
    }
    start.addEventListener('click', () => {
      if (!['http:','https:'].includes(location.protocol)) {
        status.textContent = 'Open this preview on localhost or use the YouTube link.';
        return;
      }
      status.textContent = 'Loading YouTube…';
      loading = setTimeout(fallback,12000);
      const frame = document.createElement('iframe');
      frame.id = 'm06-youtube';
      frame.title = 'KFY SMART | Where Motion Starts';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const q = new URLSearchParams({enablejsapi:'1',origin:location.origin,
        playsinline:'1',autoplay:'1',rel:'0',controls:'1'});
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?' + q;
      playerBox.replaceChildren(frame);
      frame.focus({preventScroll:true});
      if (window.YT?.Player) { bind(frame); return; }
      const old = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function() {
        try { if (typeof old === 'function') old.apply(window, arguments); }
        finally { bind(frame); }
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"],script[src*="youtube.com/player_api"]')) {
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.youtube.com/iframe_api';
        script.referrerPolicy = 'strict-origin-when-cross-origin';
        script.onerror = fallback;
        document.head.append(script);
      }
    });
    root.addEventListener('click', e => {
      const choice = e.target.closest?.('a[data-choice]')?.dataset.choice;
      if (choices.includes(choice)) push('cta_click',-1,choice);
    });
    document.addEventListener('click', e => {
      if (e.target.closest?.('[data-consent-reject]')) resetCoverage();
    });
    window.addEventListener('storage', () => { if (!allowed()) resetCoverage(); });
    window.addEventListener('pagehide', () => {clearInterval(timer); last = null;});
    window.addEventListener('pageshow', () => {
      if (player?.getPlayerState?.() === 1) change({data:1,target:player});
    });
    return resetCoverage;
  }

  const production = location.protocol === 'https:' && ['www.kfysmart.com','kfysmart.com'].includes(location.hostname);
  mount(document.querySelector('[data-motion06]'), () => production && consent(),
    item => (window.dataLayer = window.dataLayer || []).push(item));
})();
