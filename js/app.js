const quizApp = (() => {
  const subjectList = [
    'Математика', 'Физика', 'Химия', 'Биология', 'География', 'Информатика', 'Дүниежүзі тарихы', 'Шет тілі', 'Құқық негіздері', 'Орыс тілі/әдебиеті', 'Қазақ тілі/әдебиеті'
  ];

  const subjectRules = {
    'Математика': ['Физика', 'География'],
    'Физика': ['Математика'],
    'Химия': ['Биология'],
    'Биология': ['Химия'],
    'География': ['Математика', 'Шет тілі'],
    'Информатика': [],
    'Дүниежүзі тарихы': ['Құқық негіздері'],
    'Шет тілі': ['География'],
    'Құқық негіздері': ['Дүниежүзі тарихы'],
    'Орыс тілі/әдебиеті': [],
    'Қазақ тілі/әдебиеті': []
  };

  const questions = [
    { id: 1, subject: 'Математика', prompt: '8 × 7 = ?', choices: ['48', '56', '64', '72'], answer: 1 },
    { id: 2, subject: 'Физика', prompt: 'Физикада тұрақты жылдамдықпен қозғалған дененің орын ауыстыруы қандай?', choices: ['Тез өзгермейді', 'Уақытқа тәуелді', 'Ешқашан болмайды', 'Тек ауырлықта'], answer: 0 },
    { id: 3, subject: 'Математика', prompt: '5² + 3² = ?', choices: ['16', '34', '25', '64'], answer: 1 },
    { id: 4, subject: 'Биология', prompt: 'Нәруыздар қандай функцияны орындайды?', choices: ['Энергия сақтау', 'Тұқым қуалау', 'Клетка құрылымын құру', 'Барлық жауап дұрыс'], answer: 3 },
    { id: 5, subject: 'География', prompt: 'Жердің ең үлкен мұхиты қандай?', choices: ['Атлант', 'Тынық', 'Үнді', 'Солтүстік Мұзды'], answer: 1 },
    { id: 6, subject: 'Химия', prompt: 'Судың химиялық формуласы қандай?', choices: ['CO₂', 'O₂', 'H₂O', 'NaCl'], answer: 2 },
    { id: 7, subject: 'Қазақ тілі/әдебиеті', prompt: 'Сөйлемнің соңында қойылатын тыныс белгісі?', choices: ['Леп белгісі', 'Сұрау белгісі', 'Нүкте', 'Қос нүкте'], answer: 2 },
    { id: 8, subject: 'Шет тілі', prompt: 'The capital of France is?', choices: ['Berlin', 'Madrid', 'Paris', 'Rome'], answer: 2 },
    { id: 9, subject: 'Құқық негіздері', prompt: 'Заң негізіндегі негізгі құқымыз?', choices: ['Тұтыну', 'Бостандық', 'Сатып алу', 'Дамыту'], answer: 1 },
    { id: 10, subject: 'Информатика', prompt: 'Компьютерде файлды сақтау үшін қолданылатын құрылғы?', choices: ['Процессор', 'Жады', 'Клавиатура', 'Монитор'], answer: 1 }
  ];

  const state = {
    selectedSubjects: [],
    queue: [],
    currentIndex: 0,
    reviewMode: false,
    reviewQueue: [],
    baseAnswered: 0,
    score: 0,
    answered: false,
    status: Array(10).fill('pending')
  };

  const subjectGrid = document.getElementById('subject-grid');
  const subjectHint = document.getElementById('subject-hint');
  const warningBox = document.getElementById('subject-warning');
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('quiz-options');
  const nextButton = document.getElementById('next-btn');
  const feedbackText = document.getElementById('feedback');
  const progressFill = document.getElementById('quiz-progress-fill');
  const progressText = document.getElementById('quiz-progress-text');
  const summaryBox = document.getElementById('quiz-summary');
  const statusText = document.getElementById('quiz-status');
  const statusGrid = document.getElementById('status-grid');
  const statusToggle = document.getElementById('status-toggle');
  const statusPanel = document.querySelector('.status-panel');

  const buildSubjectSelection = () => {
    if (!subjectGrid) return;
    subjectGrid.innerHTML = '';

    subjectList.forEach((subject) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'subject-chip';
      button.textContent = subject;

      const isSelected = state.selectedSubjects.includes(subject);
      if (isSelected) button.classList.add('is-selected');

      const compatible = state.selectedSubjects.length < 2 || state.selectedSubjects.includes(subject) || (state.selectedSubjects.length === 1 && subjectRules[state.selectedSubjects[0]]?.includes(subject));
      if (!compatible && state.selectedSubjects.length === 1) {
        button.classList.add('is-disabled');
      }

      button.addEventListener('click', () => toggleSubject(subject));
      subjectGrid.appendChild(button);
    });
  };

  const toggleSubject = (subject) => {
    if (state.selectedSubjects.includes(subject)) {
      state.selectedSubjects = state.selectedSubjects.filter((item) => item !== subject);
    } else if (state.selectedSubjects.length < 2) {
      if (state.selectedSubjects.length === 1 && !subjectRules[state.selectedSubjects[0]]?.includes(subject) && !subjectRules[subject]?.includes(state.selectedSubjects[0])) {
        if (warningBox) {
          warningBox.classList.remove('hidden');
          warningBox.textContent = `${subject} таңдауымен ${state.selectedSubjects[0]} үйлесімсіз. Қайта таңдаңыз.`;
        }
        return;
      }
      state.selectedSubjects.push(subject);
    }

    if (warningBox) {
      warningBox.classList.add('hidden');
    }
    buildSubjectSelection();
    updateSubjectHint();
    if (state.selectedSubjects.length === 2) {
      generateQuizQueue();
    }
  };

  const updateSubjectHint = () => {
    if (!subjectHint) return;
    if (state.selectedSubjects.length === 2) {
      subjectHint.textContent = `${state.selectedSubjects[0]} + ${state.selectedSubjects[1]} · ready`;
    } else if (state.selectedSubjects.length === 1) {
      subjectHint.textContent = 'Екінші пәнді таңдаңыз';
    } else {
      subjectHint.textContent = 'Таңдау жасауға дайын';
    }
  };

  const generateQuizQueue = () => {
    const filtered = questions.filter((q) => state.selectedSubjects.includes(q.subject));
    state.queue = filtered.slice(0, 10);
    state.currentIndex = 0;
    state.reviewMode = false;
    state.reviewQueue = [];
    state.baseAnswered = 0;
    state.score = 0;
    state.answered = false;
    state.status = Array(10).fill('pending');
    renderQuestion();
    renderStatusGrid();
  };

  const updateProgressUI = () => {
    const total = state.queue.length || 10;
    const percent = Math.min(100, Math.round((state.score / total) * 100));
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressText) progressText.textContent = `${percent}%`;
    if (statusText) {
      if (state.reviewMode) {
        statusText.textContent = `Қайталану циклі · ${state.reviewQueue.length} сұрақ қалды`;
      } else {
        statusText.textContent = `Сұрақ ${Math.min(state.baseAnswered + 1, total)} / ${total}`;
      }
    }
  };

  const getActiveQuestion = () => {
    const queue = state.reviewMode ? state.reviewQueue : state.queue;
    return queue[state.currentIndex];
  };

  const renderQuestion = () => {
    const activeQuestion = getActiveQuestion();
    if (!activeQuestion) {
      showSummary();
      return;
    }

    if (questionText) questionText.textContent = activeQuestion.prompt;
    if (optionsContainer) {
      optionsContainer.innerHTML = '';
      activeQuestion.choices.forEach((choice, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-option';
        button.textContent = `${String.fromCharCode(65 + index)}. ${choice}`;
        button.addEventListener('click', () => handleAnswer(index));
        optionsContainer.appendChild(button);
      });
    }
    if (feedbackText) feedbackText.textContent = '';
    if (nextButton) nextButton.classList.add('hidden');
    state.answered = false;
    updateProgressUI();
  };

  const renderStatusGrid = () => {
    if (!statusGrid) return;
    statusGrid.innerHTML = '';
    state.status.forEach((item, index) => {
      const badge = document.createElement('div');
      badge.className = 'status-item';
      badge.textContent = index + 1;
      if (item === 'correct') badge.classList.add('is-correct');
      if (item === 'wrong') badge.classList.add('is-wrong');
      if (item === 'review') badge.classList.add('is-review');
      statusGrid.appendChild(badge);
    });
  };

  const showSummary = () => {
    if (summaryBox) {
      summaryBox.classList.remove('hidden');
      summaryBox.innerHTML = `
        <h3>Тренажер аяқталды</h3>
        <p>Дұрыс жауаптар: ${state.score} / ${state.queue.length}</p>
        <p>${state.score === state.queue.length ? 'Сіз идеалды нәтиже көрсеттіңіз!' : 'Қате сұрақтар қайта ұсынылды.'}</p>
      `;
    }
    if (questionText) questionText.textContent = 'Барлық сұрақтар толықтырылған';
    if (optionsContainer) optionsContainer.innerHTML = '';
    if (feedbackText) feedbackText.textContent = 'Барлық циклдер аяқталды.';
    if (nextButton) nextButton.classList.add('hidden');
  };

  const startReviewLoop = () => {
    state.reviewMode = true;
    state.reviewQueue = [...state.reviewQueue];
    state.currentIndex = 0;
    renderQuestion();
    renderStatusGrid();
  };

  const advanceQuestion = () => {
    if (state.reviewMode) {
      const queue = state.reviewQueue;
      if (!queue.length) {
        showSummary();
        return;
      }
      state.currentIndex = state.currentIndex >= queue.length - 1 ? 0 : state.currentIndex + 1;
      renderQuestion();
      return;
    }

    if (state.currentIndex < state.queue.length - 1) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      showSummary();
    }
  };

  const handleAnswer = (answerIndex) => {
    if (state.answered) return;
    const activeQuestion = getActiveQuestion();
    if (!activeQuestion) return;

    state.answered = true;
    const buttons = optionsContainer?.querySelectorAll('.quiz-option');
    const currentIndex = state.reviewMode ? state.reviewQueue.indexOf(activeQuestion) : state.currentIndex;

    buttons?.forEach((button, index) => {
      button.disabled = true;
      if (index === activeQuestion.answer) {
        button.classList.add('is-correct');
      } else if (index === answerIndex) {
        button.classList.add('is-wrong');
      }
    });

    if (answerIndex === activeQuestion.answer) {
      state.score += 1;
      state.status[currentIndex] = 'correct';
      if (state.reviewMode) {
        state.reviewQueue = state.reviewQueue.filter((item) => item.id !== activeQuestion.id);
      }
      if (feedbackText) feedbackText.textContent = 'Дұрыс!';
    } else {
      state.status[currentIndex] = 'wrong';
      if (!state.reviewMode) {
        state.reviewQueue = [...state.reviewQueue, activeQuestion];
      } else {
        state.reviewQueue = [...state.reviewQueue.filter((item) => item.id !== activeQuestion.id), activeQuestion];
      }
      if (feedbackText) feedbackText.textContent = 'Жауап дұрыс емес. Қайталау циклі іске қосылады.';
    }

    if (!state.reviewMode) {
      state.baseAnswered += 1;
      if (state.baseAnswered === state.queue.length) {
        if (state.reviewQueue.length > 0) {
          state.reviewQueue.forEach((item) => {
            const idx = state.queue.findIndex((q) => q.id === item.id);
            if (idx >= 0) state.status[idx] = 'review';
          });
          startReviewLoop();
          return;
        }
        showSummary();
        return;
      }
    } else {
      if (state.reviewQueue.length === 0) {
        state.status = state.status.map((item) => (item === 'review' ? 'correct' : item));
        showSummary();
        return;
      }
    }

    renderStatusGrid();
    if (nextButton) nextButton.classList.remove('hidden');
    updateProgressUI();
  };

  const bindEvents = () => {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });

    if (nextButton) {
      nextButton.addEventListener('click', advanceQuestion);
    }

    if (statusToggle && statusPanel) {
      statusToggle.addEventListener('click', () => {
        statusPanel.classList.toggle('is-collapsed');
      });
    }
  };

  const init = () => {
    bindEvents();
    buildSubjectSelection();
    updateSubjectHint();
    renderStatusGrid();
  };

  return { init };
})();

quizApp.init();
