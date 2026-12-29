(function () {
    const API_BASE = window.FLIPPLAY_CONFIG?.API_BASE_URL || 'http://localhost:8000/api';
    const token = localStorage.getItem('token') || localStorage.getItem('flipplay_token');

    const statusBanner = document.getElementById('quiz-status');
    const scoreEl = document.getElementById('quiz-score');
    const synopsisEl = document.getElementById('quiz-synopsis');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const newQuestionBtn = document.getElementById('new-question-btn');

    let currentQuestionId = null;
    let isAnswered = false;

    function showStatus(message, isError = false) {
        statusBanner.textContent = message;
        statusBanner.classList.remove('hidden');
        statusBanner.style.color = isError ? '#ef4444' : '#22c55e';
    }

    function hideStatus() {
        statusBanner.classList.add('hidden');
    }

    function authHeaders() {
        return {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
        };
    }

    async function fetchScore() {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/quiz/score`, {
                headers: authHeaders(),
            });
            if (!res.ok) return;
            const data = await res.json();
            scoreEl.textContent = `Score: ${data.score}`;
        } catch (err) {
            console.error('Failed to fetch score:', err);
        }
    }

    async function fetchQuestion() {
        if (!token) {
            showStatus('Please login first to play the quiz.', true);
            synopsisEl.textContent = 'Authentication required.';
            optionsEl.innerHTML = '';
            return;
        }

        hideStatus();
        feedbackEl.classList.add('hidden');
        feedbackEl.className = 'quiz-feedback hidden';
        synopsisEl.textContent = 'Loading question...';
        optionsEl.innerHTML = '';
        isAnswered = false;

        try {
            const res = await fetch(`${API_BASE}/quiz/question`, {
                headers: authHeaders(),
            });
            const data = await res.json();

            if (!res.ok) {
                showStatus(data.message || 'Failed to load question.', true);
                synopsisEl.textContent = 'Unable to load question.';
                return;
            }

            currentQuestionId = data.question_id;
            synopsisEl.textContent = data.synopsis;

            data.options.forEach((opt) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'quiz-option-btn';
                btn.textContent = opt.title;
                btn.dataset.mediaId = opt.id;
                btn.addEventListener('click', () => submitAnswer(opt.id, btn));
                optionsEl.appendChild(btn);
            });
        } catch (err) {
            showStatus('Network error while fetching question.', true);
        }
    }

    async function submitAnswer(mediaId, clickedBtn) {
        if (isAnswered || !currentQuestionId) return;
        isAnswered = true;

        const buttons = optionsEl.querySelectorAll('.quiz-option-btn');
        buttons.forEach((b) => { b.disabled = true; });

        try {
            const res = await fetch(`${API_BASE}/quiz/questions/${currentQuestionId}/answer`, {
                method: 'POST',
                headers: authHeaders(),
                body: JSON.stringify({ media_id: mediaId }),
            });
            const data = await res.json();

            if (!res.ok) {
                showStatus(data.message || 'Failed to submit answer.', true);
                return;
            }

            feedbackEl.classList.remove('hidden');
            if (data.is_correct) {
                clickedBtn.classList.add('correct');
                feedbackEl.classList.add('correct');
                feedbackEl.textContent = `Correct! The title is "${data.correct_media.title}".`;
            } else {
                clickedBtn.classList.add('incorrect');
                feedbackEl.classList.add('incorrect');
                feedbackEl.textContent = `Incorrect. The correct title is "${data.correct_media.title}".`;

                buttons.forEach((b) => {
                    if (Number(b.dataset.mediaId) === Number(data.correct_media.id)) {
                        b.classList.add('correct');
                    }
                });
            }

            await fetchScore();
        } catch (err) {
            showStatus('Network error while submitting answer.', true);
        }
    }

    newQuestionBtn.addEventListener('click', fetchQuestion);

    fetchScore();
    fetchQuestion();
})();
