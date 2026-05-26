// 自己肯定感向上アプリケーション
class SelfEsteemTracker {
    constructor() {
        this.data = this.loadData();
        this.currentTemptation = null;
        this.init();
    }

    // データの読み込み
    loadData() {
        const savedData = localStorage.getItem('selfEsteemData');
        if (savedData) {
            return JSON.parse(savedData);
        }
        return {
            userName: '',
            startDate: null,
            // やりたいこと
            positive: {
                workout: { records: [], total: 0, streak: 0 },
                running: { records: [], total: 0, streak: 0 },
                cycling: { records: [], total: 0, streak: 0 }
            },
            // やりたくないこと
            negative: {
                masturbation: { startDate: null, resets: [], temptations: 0, longestStreak: 0 },
                smoking: { startDate: null, resets: [], temptations: 0, longestStreak: 0 },
                slacking: { startDate: null, resets: [], temptations: 0, longestStreak: 0 },
                lying: { startDate: null, resets: [], temptations: 0, longestStreak: 0 }
            },
            // 振り返り
            reflections: [],
            // スコア履歴
            scoreHistory: []
        };
    }

    // データの保存
    saveData() {
        localStorage.setItem('selfEsteemData', JSON.stringify(this.data));
    }

    // 初期化
    init() {
        this.setupEventListeners();
        this.checkSetupStatus();
        
        if (this.data.startDate) {
            this.showMainScreen();
            this.updateAllStats();
            this.renderCalendar();
            this.renderGrowthChart();
        }
    }

    // イベントリスナーの設定
    setupEventListeners() {
        // 初期設定フォーム
        const setupForm = document.getElementById('setup-form');
        if (setupForm) {
            setupForm.addEventListener('submit', (e) => this.handleSetup(e));
        }

        // タブ切り替え
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // やりたいこと記録ボタン
        const habitBtns = document.querySelectorAll('.habit-btn');
        habitBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const habit = e.target.dataset.habit;
                this.recordPositiveHabit(habit);
            });
        });

        // やりたくないこと回避ボタン
        const avoidBtns = document.querySelectorAll('.avoid-btn');
        avoidBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const habit = e.target.dataset.avoid;
                this.recordAvoidance(habit);
            });
        });

        // 誘惑ボタン
        const temptationBtns = document.querySelectorAll('.temptation-btn');
        temptationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const habit = e.target.dataset.avoid;
                this.showCopingStrategies(habit);
            });
        });

        // 対処法カードのボタン
        const overcomeBtn = document.getElementById('overcome-btn');
        if (overcomeBtn) {
            overcomeBtn.addEventListener('click', () => this.handleTemptationOvercome());
        }

        const failedBtn = document.getElementById('failed-btn');
        if (failedBtn) {
            failedBtn.addEventListener('click', () => this.handleTemptationFailed());
        }

        const closeCopingBtn = document.getElementById('close-coping-btn');
        if (closeCopingBtn) {
            closeCopingBtn.addEventListener('click', () => this.hideCopingStrategies());
        }

        // 振り返り保存ボタン
        const saveReflectionBtn = document.getElementById('save-reflection-btn');
        if (saveReflectionBtn) {
            saveReflectionBtn.addEventListener('click', () => this.saveReflection());
        }

        // エクスポートボタン
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        // インポートボタン
        const importBtn = document.getElementById('import-btn');
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importData());
        }

        // リセットボタン
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.handleReset());
        }
    }

    // セットアップ状態の確認
    checkSetupStatus() {
        const setupScreen = document.getElementById('setup-screen');
        const mainScreen = document.getElementById('main-screen');
        
        if (this.data.startDate) {
            setupScreen.classList.add('hidden');
            mainScreen.classList.remove('hidden');
        } else {
            setupScreen.classList.remove('hidden');
            mainScreen.classList.add('hidden');
            // 現在時刻をデフォルト値として設定
            const now = new Date();
            const startDateInput = document.getElementById('start-date');
            if (startDateInput) {
                startDateInput.value = this.formatDateTimeLocal(now);
            }
        }
    }

    // 日時をローカル形式にフォーマット
    formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    // セットアップ処理
    handleSetup(e) {
        e.preventDefault();
        
        const userName = document.getElementById('user-name').value;
        const startDate = document.getElementById('start-date').value;

        this.data.userName = userName;
        this.data.startDate = new Date(startDate).toISOString();
        
        // やりたくないことの開始日を設定
        const now = new Date().toISOString();
        Object.keys(this.data.negative).forEach(key => {
            this.data.negative[key].startDate = now;
        });
        
        this.saveData();
        this.showMainScreen();
        this.updateAllStats();
        this.renderCalendar();
        this.renderGrowthChart();
    }

    // メイン画面を表示
    showMainScreen() {
        document.getElementById('setup-screen').classList.add('hidden');
        document.getElementById('main-screen').classList.remove('hidden');
    }

    // タブ切り替え
    switchTab(tabName) {
        // タブボタンの切り替え
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // タブコンテンツの切り替え
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // タブごとの更新処理
        if (tabName === 'reflection') {
            this.renderPastReflections();
        } else if (tabName === 'stats') {
            this.updateStatsTab();
        }
    }

    // すべての統計を更新
    updateAllStats() {
        this.updateDailyScore();
        this.updatePositiveStats();
        this.updateNegativeStats();
    }

    // 日次スコアの更新
    updateDailyScore() {
        const today = new Date().toDateString();
        let dailyScore = 0;

        // やりたいことの実行回数（各+10点）
        Object.keys(this.data.positive).forEach(key => {
            const todayRecords = this.data.positive[key].records.filter(r => 
                new Date(r).toDateString() === today
            );
            dailyScore += todayRecords.length * 10;
        });

        // やりたくないことの回避（各+5点）
        Object.keys(this.data.negative).forEach(key => {
            const days = this.calculateAvoidanceDays(key);
            if (days > 0) {
                dailyScore += 5;
            }
        });

        document.getElementById('daily-score').textContent = dailyScore;
        
        // 総合スコアの計算
        const totalScore = this.calculateTotalScore();
        document.getElementById('total-score').textContent = totalScore;

        // 継続日数
        const startDate = new Date(this.data.startDate);
        const now = new Date();
        const totalDays = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
        document.getElementById('total-days').textContent = totalDays;

        // スコアメッセージ
        this.updateScoreMessage(dailyScore);

        // スコア履歴に追加
        this.addScoreToHistory(dailyScore);
    }

    // 総合スコアの計算
    calculateTotalScore() {
        let total = 0;

        // やりたいことの総回数
        Object.keys(this.data.positive).forEach(key => {
            total += this.data.positive[key].total * 10;
        });

        // やりたくないことの回避日数
        Object.keys(this.data.negative).forEach(key => {
            total += this.calculateAvoidanceDays(key) * 5;
        });

        return total;
    }

    // スコアメッセージの更新
    updateScoreMessage(score) {
        const messageEl = document.getElementById('score-message');
        let message = '';

        if (score >= 50) {
            message = `🎉 素晴らしい！今日は${score}点です！自分を誇りに思ってください！`;
        } else if (score >= 30) {
            message = `👍 良い調子です！${score}点獲得しました！`;
        } else if (score >= 10) {
            message = `💪 頑張っています！${score}点です。この調子で続けましょう！`;
        } else {
            message = '🌱 今日も新しい一日です。小さな一歩から始めましょう！';
        }

        messageEl.textContent = message;
    }

    // スコア履歴に追加
    addScoreToHistory(score) {
        const today = new Date().toDateString();
        const existingIndex = this.data.scoreHistory.findIndex(s => 
            new Date(s.date).toDateString() === today
        );

        if (existingIndex >= 0) {
            this.data.scoreHistory[existingIndex].score = score;
        } else {
            this.data.scoreHistory.push({
                date: new Date().toISOString(),
                score: score
            });
        }

        // 最新30日分のみ保持
        if (this.data.scoreHistory.length > 30) {
            this.data.scoreHistory = this.data.scoreHistory.slice(-30);
        }

        this.saveData();
    }

    // やりたいことの統計更新
    updatePositiveStats() {
        const today = new Date().toDateString();

        Object.keys(this.data.positive).forEach(key => {
            const habit = this.data.positive[key];
            
            // 今日の回数
            const todayCount = habit.records.filter(r => 
                new Date(r).toDateString() === today
            ).length;
            document.getElementById(`${key}-today`).textContent = `今日: ${todayCount}回`;

            // 総回数
            document.getElementById(`${key}-total`).textContent = habit.total;

            // 連続日数
            const streak = this.calculatePositiveStreak(key);
            document.getElementById(`${key}-streak`).textContent = streak;
        });
    }

    // やりたいことの連続日数計算
    calculatePositiveStreak(habitKey) {
        const records = this.data.positive[habitKey].records;
        if (records.length === 0) return 0;

        const sortedRecords = [...records].sort((a, b) => new Date(b) - new Date(a));
        
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        const uniqueDates = new Set();
        sortedRecords.forEach(r => {
            const dateStr = new Date(r).toDateString();
            uniqueDates.add(dateStr);
        });

        const sortedDates = Array.from(uniqueDates).sort((a, b) => 
            new Date(b) - new Date(a)
        );

        for (let i = 0; i < sortedDates.length; i++) {
            const recordDate = new Date(sortedDates[i]);
            recordDate.setHours(0, 0, 0, 0);

            const daysDiff = Math.floor((currentDate - recordDate) / (1000 * 60 * 60 * 24));

            if (daysDiff === streak) {
                streak++;
            } else if (daysDiff > streak) {
                break;
            }
        }

        return streak;
    }

    // やりたくないことの統計更新
    updateNegativeStats() {
        Object.keys(this.data.negative).forEach(key => {
            const days = this.calculateAvoidanceDays(key);
            document.getElementById(`${key}-days`).textContent = `${days}日継続中`;

            const longest = this.data.negative[key].longestStreak;
            document.getElementById(`${key}-longest`).textContent = longest;

            const temptations = this.data.negative[key].temptations;
            document.getElementById(`${key}-temptations`).textContent = temptations;

            // 最長記録の更新
            if (days > longest) {
                this.data.negative[key].longestStreak = days;
                this.saveData();
            }
        });
    }

    // 回避日数の計算
    calculateAvoidanceDays(habitKey) {
        const habit = this.data.negative[habitKey];
        const startDate = habit.resets.length > 0 
            ? new Date(habit.resets[habit.resets.length - 1])
            : new Date(habit.startDate);
        
        const now = new Date();
        const days = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
        return days;
    }

    // やりたいことを記録
    recordPositiveHabit(habitKey) {
        const now = new Date().toISOString();
        this.data.positive[habitKey].records.push(now);
        this.data.positive[habitKey].total++;
        
        this.saveData();
        this.updateAllStats();
        this.renderCalendar();
        this.renderGrowthChart();
        
        this.showNotification(`✅ ${this.getHabitName(habitKey)}を記録しました！素晴らしい！`, 'success');
    }

    // 回避を記録
    recordAvoidance(habitKey) {
        this.showNotification(`🎉 ${this.getAvoidanceName(habitKey)}を避けられました！自制心が育っています！`, 'success');
        this.updateAllStats();
    }

    // 対処法を表示
    showCopingStrategies(habitKey) {
        this.currentTemptation = habitKey;
        document.getElementById('coping-card').classList.remove('hidden');
        
        // 誘惑カウントを増やす
        this.data.negative[habitKey].temptations++;
        this.saveData();
        this.updateNegativeStats();
    }

    // 対処法を非表示
    hideCopingStrategies() {
        document.getElementById('coping-card').classList.add('hidden');
        this.currentTemptation = null;
    }

    // 誘惑を乗り越えた
    handleTemptationOvercome() {
        if (this.currentTemptation) {
            this.showNotification('💪 誘惑を乗り越えました！あなたは強い！', 'success');
            this.hideCopingStrategies();
            this.updateAllStats();
        }
    }

    // 誘惑に負けた
    handleTemptationFailed() {
        if (this.currentTemptation) {
            if (confirm('リセットしますか？大丈夫、また始めればいいんです。')) {
                const now = new Date().toISOString();
                this.data.negative[this.currentTemptation].resets.push(now);
                this.saveData();
                
                this.showNotification('リセットしました。また今日から始めましょう。あなたならできます。', 'info');
                this.hideCopingStrategies();
                this.updateAllStats();
            }
        }
    }

    // 振り返りを保存
    saveReflection() {
        const achievements = document.getElementById('achievements').value.trim();
        const gratitude = document.getElementById('gratitude').value.trim();
        const tomorrowGoal = document.getElementById('tomorrow-goal').value.trim();

        if (!achievements && !gratitude && !tomorrowGoal) {
            this.showNotification('少なくとも1つは入力してください', 'warning');
            return;
        }

        const reflection = {
            date: new Date().toISOString(),
            achievements: achievements,
            gratitude: gratitude,
            tomorrowGoal: tomorrowGoal
        };

        this.data.reflections.push(reflection);
        this.saveData();

        // フォームをクリア
        document.getElementById('achievements').value = '';
        document.getElementById('gratitude').value = '';
        document.getElementById('tomorrow-goal').value = '';

        this.showNotification('✅ 振り返りを保存しました！', 'success');
        this.renderPastReflections();
    }

    // 過去の振り返りを表示
    renderPastReflections() {
        const container = document.getElementById('past-reflections');
        
        if (this.data.reflections.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666;">まだ振り返りがありません</p>';
            return;
        }

        const sortedReflections = [...this.data.reflections].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );

        container.innerHTML = sortedReflections.map(r => {
            const date = new Date(r.date);
            const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
            
            return `
                <div class="reflection-entry">
                    <div class="reflection-date">${dateStr}</div>
                    ${r.achievements ? `
                        <div class="reflection-content">
                            <strong>できたこと:</strong>
                            <p>${this.escapeHtml(r.achievements)}</p>
                        </div>
                    ` : ''}
                    ${r.gratitude ? `
                        <div class="reflection-content">
                            <strong>感謝したいこと:</strong>
                            <p>${this.escapeHtml(r.gratitude)}</p>
                        </div>
                    ` : ''}
                    ${r.tomorrowGoal ? `
                        <div class="reflection-content">
                            <strong>明日の目標:</strong>
                            <p>${this.escapeHtml(r.tomorrowGoal)}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // 統計タブの更新
    updateStatsTab() {
        // 総合統計
        let positiveTotal = 0;
        Object.keys(this.data.positive).forEach(key => {
            positiveTotal += this.data.positive[key].total;
        });
        document.getElementById('positive-total').textContent = positiveTotal;

        let negativeTotal = 0;
        Object.keys(this.data.negative).forEach(key => {
            negativeTotal += this.calculateAvoidanceDays(key);
        });
        document.getElementById('negative-total').textContent = negativeTotal;

        // 平均スコア
        if (this.data.scoreHistory.length > 0) {
            const sum = this.data.scoreHistory.reduce((acc, s) => acc + s.score, 0);
            const avg = Math.round(sum / this.data.scoreHistory.length);
            document.getElementById('average-score').textContent = avg;
        } else {
            document.getElementById('average-score').textContent = 0;
        }

        this.renderCalendar();
        this.renderGrowthChart();
    }

    // カレンダーを描画
    renderCalendar() {
        const calendar = document.getElementById('calendar');
        if (!calendar) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        calendar.innerHTML = '';

        // 曜日ヘッダー
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        weekdays.forEach(day => {
            const div = document.createElement('div');
            div.className = 'calendar-day header';
            div.textContent = day;
            calendar.appendChild(div);
        });

        // 空白セル
        for (let i = 0; i < firstDay.getDay(); i++) {
            const div = document.createElement('div');
            div.className = 'calendar-day';
            calendar.appendChild(div);
        }

        // 日付セル
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateString = date.toDateString();
            
            // やりたいことの実行チェック
            let hasPositive = false;
            Object.keys(this.data.positive).forEach(key => {
                if (this.data.positive[key].records.some(r => 
                    new Date(r).toDateString() === dateString
                )) {
                    hasPositive = true;
                }
            });

            // やりたくないことの回避チェック
            let hasNegative = true;
            Object.keys(this.data.negative).forEach(key => {
                const resets = this.data.negative[key].resets;
                if (resets.some(r => new Date(r).toDateString() === dateString)) {
                    hasNegative = false;
                }
            });

            const div = document.createElement('div');
            div.className = 'calendar-day';
            div.textContent = day;
            
            if (hasPositive && hasNegative) {
                div.classList.add('both');
            } else if (hasPositive) {
                div.classList.add('positive');
            } else if (hasNegative && date <= now) {
                div.classList.add('negative');
            }
            
            if (dateString === now.toDateString()) {
                div.classList.add('today');
            }
            
            calendar.appendChild(div);
        }
    }

    // 成長グラフを描画
    renderGrowthChart() {
        const chart = document.getElementById('growth-chart');
        if (!chart) return;

        chart.innerHTML = '';

        if (this.data.scoreHistory.length === 0) {
            chart.innerHTML = '<p style="text-align: center; color: #666; margin: auto;">まだデータがありません</p>';
            return;
        }

        const maxScore = Math.max(...this.data.scoreHistory.map(s => s.score), 1);
        const recentScores = this.data.scoreHistory.slice(-14); // 最新14日分

        recentScores.forEach(score => {
            const date = new Date(score.date);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            const height = (score.score / maxScore) * 100;

            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.style.height = `${height}%`;
            bar.title = `${dateStr}: ${score.score}点`;
            
            const label = document.createElement('div');
            label.className = 'chart-bar-label';
            label.textContent = dateStr;
            bar.appendChild(label);

            chart.appendChild(bar);
        });
    }

    // データのエクスポート
    exportData() {
        const dataStr = JSON.stringify(this.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `self-esteem-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('✅ データをエクスポートしました', 'success');
    }

    // データのインポート
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedData = JSON.parse(event.target.result);
                    
                    // データの検証
                    if (!importedData.startDate || !importedData.positive || !importedData.negative) {
                        throw new Error('無効なデータ形式です');
                    }
                    
                    // 確認ダイアログ
                    if (confirm('現在のデータは上書きされます。インポートしますか？\n\n※事前に現在のデータをエクスポートすることをお勧めします。')) {
                        this.data = importedData;
                        this.saveData();
                        this.updateAllStats();
                        this.renderCalendar();
                        this.renderGrowthChart();
                        this.showNotification('✅ データをインポートしました！', 'success');
                        
                        // ページをリロードして完全に反映
                        setTimeout(() => location.reload(), 1500);
                    }
                } catch (error) {
                    this.showNotification('❌ データの読み込みに失敗しました: ' + error.message, 'warning');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    }

    // データのリセット
    handleReset() {
        if (confirm('本当にすべてのデータをリセットしますか？この操作は取り消せません。')) {
            if (confirm('最終確認: すべてのデータが削除されます。よろしいですか？')) {
                localStorage.removeItem('selfEsteemData');
                location.reload();
            }
        }
    }

    // 習慣名の取得
    getHabitName(key) {
        const names = {
            workout: '筋トレ',
            running: 'ランニング',
            cycling: '自転車'
        };
        return names[key] || key;
    }

    // 回避習慣名の取得
    getAvoidanceName(key) {
        const names = {
            masturbation: '自慰行為',
            smoking: '喫煙',
            slacking: '業務をさぼること',
            lying: '嘘をつくこと'
        };
        return names[key] || key;
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 通知表示
    showNotification(message, type = 'info') {
        // 既存の通知を削除
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'success' ? '#4CAF50' : type === 'warning' ? '#FF9800' : '#2196F3'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            font-weight: 600;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// アニメーションスタイルを追加
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// アプリケーションの起動
document.addEventListener('DOMContentLoaded', () => {
    new SelfEsteemTracker();
});

// Made with Bob