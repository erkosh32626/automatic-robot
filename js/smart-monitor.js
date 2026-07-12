const smartMonitor = (() => {
  const state = {
    progress: Number(window.localStorage.getItem('synapseProgress')) || 0,
    connected: true,
    performance: 'optimal'
  };

  const progressFill = document.querySelector('.progress-fill');
  const progressPercent = document.querySelector('.progress-value');
  const statusText = document.querySelector('[data-status]');

  const updateProgress = (value = state.progress) => {
    state.progress = Math.min(100, Math.max(0, Number(value) || 0));
    if (progressFill) progressFill.style.width = `${state.progress}%`;
    if (progressPercent) progressPercent.textContent = `${state.progress}%`;
    window.localStorage.setItem('synapseProgress', String(state.progress));
  };

  const updateStatus = () => {
    if (statusText) {
      statusText.textContent = `Synapse • ${state.connected ? 'Online' : 'Offline'} • ${state.performance}`;
    }
  };

  const boostProgress = (amount = 4) => {
    updateProgress(state.progress + amount);
  };

  const bindEvents = () => {
    const quizAction = document.getElementById('triggerQuizAction');
    const chatAction = document.getElementById('triggerChatAction');

    if (quizAction) {
      quizAction.addEventListener('click', () => boostProgress(6));
    }

    if (chatAction) {
      chatAction.addEventListener('click', () => boostProgress(4));
    }
  };

  const init = () => {
    updateStatus();
    updateProgress(state.progress);
    bindEvents();
    window.addEventListener('synapse-progress', (event) => {
      updateProgress(event.detail.value);
    });
  };

  return { init, boostProgress };
})();

smartMonitor.init();
