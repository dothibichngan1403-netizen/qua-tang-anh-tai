/* ==========================================================================
   WEBSITE QUÀ TẶNG TRI ÂN ANH TÀI — TƯƠNG TÁC & TRÌNH PHÁT NHẠC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('bgAudio');
  const audioDock = document.getElementById('audioDock');
  const dockPlayBtn = document.getElementById('dockPlayBtn');
  const dockPlayIcon = document.getElementById('dockPlayIcon');
  const headerMusicBtn = document.getElementById('headerMusicBtn');
  const headerMusicIcon = document.getElementById('headerMusicIcon');
  const headerMusicLabel = document.getElementById('headerMusicLabel');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const chapterMusicBtn = document.getElementById('chapterMusicBtn');
  const chapterMusicBtnText = document.getElementById('chapterMusicBtnText');
  const audioTime = document.getElementById('audioTime');
  const audioProgressBar = document.getElementById('audioProgressBar');
  const audioProgressFill = document.getElementById('audioProgressFill');
  const toastBanner = document.getElementById('toastBanner');
  const siteHeader = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const fontToggleBtn = document.getElementById('fontToggleBtn');

  let fadeTimer = null;
  let toastTimer = null;

  /* 1. Định dạng thời gian mm:ss */
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* 2. Thông báo nổi thanh lịch */
  function showToast(msg) {
    if (!toastBanner) return;
    toastBanner.textContent = msg;
    toastBanner.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.classList.remove('is-show');
    }, 3600);
  }

  /* 3. Đồng bộ giao diện tất cả các nút điều khiển nhạc */
  function syncMusicUI(playing) {
    if (audioDock) audioDock.classList.toggle('is-playing', playing);
    if (dockPlayIcon) dockPlayIcon.textContent = playing ? '❚❚' : '▶';
    if (headerMusicBtn) headerMusicBtn.classList.toggle('is-playing', playing);
    if (headerMusicIcon) headerMusicIcon.textContent = playing ? '❚❚' : '♪';
    if (headerMusicLabel) headerMusicLabel.textContent = playing ? 'Đang Phát' : 'Nhạc';
    if (chapterMusicBtnText) chapterMusicBtnText.textContent = playing ? 'Tạm Dừng Nhạc' : 'Phát Ca Khúc';
    if (openGiftBtn) {
      openGiftBtn.innerHTML = playing
        ? '<span aria-hidden="true">❚❚</span> Đang Vang Khúc Quân Hành'
        : '<span aria-hidden="true">▶</span> Mở Quà &amp; Nghe Khúc Quân Hành';
    }
  }

  /* 4. Phát nhạc với hiệu ứng fade-in êm tai */
  function playMusicWithFade() {
    if (!audio) return;
    clearInterval(fadeTimer);
    audio.volume = 0.12;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          syncMusicUI(true);
          showToast('Đang phát: Hát mãi khúc quân hành — Nhạc sĩ Diệp Minh Tuyền');
          let vol = 0.12;
          fadeTimer = setInterval(() => {
            vol = Math.min(0.85, vol + 0.06);
            audio.volume = vol;
            if (vol >= 0.85) clearInterval(fadeTimer);
          }, 120);
        })
        .catch(() => {
          syncMusicUI(false);
          showToast('Vui lòng chạm nút Phát nhạc góc dưới phải để thưởng thức ca khúc.');
        });
    }
  }

  function pauseMusic() {
    if (!audio) return;
    clearInterval(fadeTimer);
    audio.pause();
    syncMusicUI(false);
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      playMusicWithFade();
    } else {
      pauseMusic();
    }
  }

  if (dockPlayBtn) dockPlayBtn.addEventListener('click', toggleMusic);
  if (headerMusicBtn) headerMusicBtn.addEventListener('click', toggleMusic);
  if (chapterMusicBtn) chapterMusicBtn.addEventListener('click', toggleMusic);

  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', () => {
      if (audio && audio.paused) {
        playMusicWithFade();
        const ch2 = document.getElementById('trang-loc-2');
        if (ch2) {
          setTimeout(() => {
            ch2.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 520);
        }
      } else {
        pauseMusic();
      }
    });
  }

  if (audio) {
    audio.addEventListener('loadedmetadata', () => {
      if (audioTime) audioTime.textContent = `00:00 / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener('timeupdate', () => {
      const dur = audio.duration || 0;
      const cur = audio.currentTime || 0;
      if (audioTime) audioTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      if (audioProgressFill && dur > 0) {
        audioProgressFill.style.width = `${(cur / dur) * 100}%`;
      }
    });

    audio.addEventListener('pause', () => syncMusicUI(false));
    audio.addEventListener('play', () => syncMusicUI(true));
  }

  if (audioProgressBar && audio) {
    audioProgressBar.addEventListener('click', (e) => {
      const rect = audioProgressBar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (audio.duration) {
        audio.currentTime = ratio * audio.duration;
      }
    });
  }

  /* 5. Chuyển đổi cỡ chữ lớn dễ đọc */
  if (fontToggleBtn) {
    fontToggleBtn.addEventListener('click', () => {
      const isLarge = document.documentElement.classList.toggle('font-large');
      fontToggleBtn.innerHTML = isLarge
        ? '<span aria-hidden="true">A</span> <span class="tool-btn-text-hide-sm">Cỡ chuẩn</span>'
        : '<span aria-hidden="true">A+</span> <span class="tool-btn-text-hide-sm">Chữ lớn</span>';
    });
  }

  /* 6. Thanh tiến trình cuộn & trạng thái header */
  function updateScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
    }
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
  }
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* 7. Đánh dấu Trang Lộc đang xem trên thanh điều hướng */
  const chapters = document.querySelectorAll('section[id^="trang-loc-"]');
  const navLinks = document.querySelectorAll('.nav-chapters a');

  if ('IntersectionObserver' in window && chapters.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );
    chapters.forEach((sec) => navObserver.observe(sec));
  }

  /* 8. Hiệu ứng xuất hiện nhẹ nhàng chuẩn tạp chí */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 9. Lightbox phóng to kỷ niệm */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const triggers = document.querySelectorAll('[data-lightbox]');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Ảnh kỷ niệm Anh Tài';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  triggers.forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(el.getAttribute('data-lightbox'), el.getAttribute('data-caption'));
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
});
