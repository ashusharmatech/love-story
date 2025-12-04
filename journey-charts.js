// Journey Visualization Charts
class JourneyCharts {
    constructor() {
        this.init();
    }

    init() {
        this.loadChartJS();
        this.createChartsSection();
    }

    loadChartJS() {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
        script.onload = () => this.renderCharts();
        document.head.appendChild(script);
    }

    createChartsSection() {
        const chartsHTML = `
            <section class="charts-section" id="chartsSection">
                <div class="charts-container">
                    <h2 class="charts-title">Our Journey Visualized</h2>
                    <div class="charts-grid">
                        <div class="chart-card">
                            <h3>Timeline of Milestones</h3>
                            <canvas id="timelineChart"></canvas>
                        </div>
                        <div class="chart-card">
                            <h3>Our Journey Together</h3>
                            <canvas id="journeyChart"></canvas>
                        </div>
                    </div>
                </div>
            </section>
        `;

        // Insert before counters section
        const countersSection = document.getElementById('countersSection');
        if (countersSection) {
            countersSection.insertAdjacentHTML('beforebegin', chartsHTML);
        }
    }

    renderCharts() {
        if (typeof Chart === 'undefined') {
            setTimeout(() => this.renderCharts(), 100);
            return;
        }

        this.renderTimelineChart();
        this.renderJourneyChart();
    }

    renderTimelineChart() {
        const ctx = document.getElementById('timelineChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['2009', '2010', '2012', '2013', '2024', '2025'],
                datasets: [{
                    label: 'Major Milestones',
                    data: [
                        { x: '2009', y: 1, label: 'First Meet' },
                        { x: '2010', y: 2, label: 'Love Realized' },
                        { x: '2012', y: 3, label: 'Marriage' },
                        { x: '2013', y: 4, label: 'First Home' },
                        { x: '2024', y: 5, label: 'Pregnancy' },
                        { x: '2025', y: 6, label: 'Parenthood' }
                    ],
                    borderColor: '#ffb3c6',
                    backgroundColor: 'rgba(255, 179, 198, 0.2)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 8,
                    pointHoverRadius: 12,
                    pointBackgroundColor: '#ffb3c6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.raw.label;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        display: false
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    renderJourneyChart() {
        const ctx = document.getElementById('journeyChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Friendship', 'Love', 'Marriage', 'Parenthood'],
                datasets: [{
                    data: [3, 3, 11, 1],
                    backgroundColor: [
                        '#d4b5f7',
                        '#ffb3c6',
                        '#a8d8ea',
                        '#ffe8a3'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                size: 14
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.label + ': ' + context.parsed + ' years';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Initialize journey charts
document.addEventListener('DOMContentLoaded', () => {
    new JourneyCharts();
});
