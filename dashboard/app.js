// Global state
let appState = {
    data: {
        summary: null,
        clinics: [],
        monthlyMetrics: [],
        conversionTrend: []
    },
    loading: false,
    error: null
};

// Chart initialization flag
let chartsInitialized = false;

// Chart update debounce
let chartUpdateTimeout = null;

// API Configuration
const API_BASE_URL = 'http://localhost:8000';

// DOM Elements
// Initialize elements after DOM is loaded
let elements = {};

function initializeElements() {
    elements = {
        // Pages
        pages: {
            dashboard: document.getElementById('dashboard-page'),
            clinics: document.getElementById('clinics-page'),
            analytics: document.getElementById('analytics-page'),
            advancedAnalytics: document.getElementById('advanced-analytics-page'),
            settings: document.getElementById('settings-page')
        },
        
        // Menu items
        menuItems: document.querySelectorAll('.menu-item'),
        
        // Loading
        loadingOverlay: document.getElementById('loading-overlay'),
        
        // Dashboard elements
        totalClinics: document.getElementById('total-clinics'),
        eligibleClinics: document.getElementById('eligible-clinics'),
        churnRate: document.getElementById('churn-rate'),
        cancelledSubscriptions: document.getElementById('cancelled-subscriptions'),
        conversions: document.getElementById('conversions'),
        conversionRate: document.getElementById('conversion-rate'),
        activeSubscriptions: document.getElementById('active-subscriptions'),
        notStartedTrials: document.getElementById('not-started-trials'),
        activeTrialsStatus: document.getElementById('active-trials-status'),
        completedTrialsStatus: document.getElementById('completed-trials-status'),
        clinicsWithActivity: document.getElementById('clinics-with-activity'),
        avgActivities: document.getElementById('avg-activities'),
        avgValidActivities: document.getElementById('avg-valid-activities'),
        
        // Charts
        monthlyChart: document.getElementById('monthly-chart'),
        conversionTrendChart: document.getElementById('conversion-trend-chart'),
        activityBreakdownChart: document.getElementById('activity-breakdown-chart'),
        predictiveMetricsChart: document.getElementById('predictive-metrics-chart'),
        
        // Clinics
        clinicSearch: document.getElementById('clinic-search'),
        statusFilter: document.getElementById('status-filter'),
        subscriptionFilter: document.getElementById('subscription-filter'),
        clinicsTableBody: document.getElementById('clinics-table-body'),
        noClinics: document.getElementById('no-clinics'),
        
        // Analytics
        timeRange: document.getElementById('time-range'),
        refreshData: document.getElementById('refresh-data'),
        conversionSpeedBars: document.getElementById('conversion-speed-bars'),
        
        // Last update
        lastUpdate: document.getElementById('last-update')
    };
}

// Chart instances
let chartInstances = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize DOM elements
    initializeElements();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set last update time
    updateLastUpdateTime();
    
    // Load initial data
    loadDashboardData();
    
    // Set up charts
    initializeCharts();
}

function setupEventListeners() {
    // Menu navigation
    elements.menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.dataset.page;
            navigateToPage(page);
        });
    });
    
    // Clinics search and filter
    if (elements.clinicSearch) {
        elements.clinicSearch.addEventListener('input', filterClinics);
    }
    
    if (elements.statusFilter) {
        elements.statusFilter.addEventListener('change', filterClinics);
    }
    
    if (elements.subscriptionFilter) {
        elements.subscriptionFilter.addEventListener('change', filterClinics);
    }
    
    // Analytics refresh
    if (elements.refreshData) {
        elements.refreshData.addEventListener('click', loadAnalyticsData);
    }
    
}

function navigateToPage(pageName) {
    console.log('Navigating to page:', pageName);
    
    // Hide all pages (with null checks)
    Object.values(elements.pages).forEach(page => {
        if (page) {
            page.classList.remove('active');
        }
    });
    
    // Show selected page
    if (elements.pages[pageName]) {
        elements.pages[pageName].classList.add('active');
    }
    
    // Update menu active state
    if (elements.menuItems) {
        elements.menuItems.forEach(item => {
            if (item) {
                item.classList.remove('active');
            }
        });
    }
    
    const activeMenuItem = document.querySelector(`[data-page="${pageName}"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
    }
    
    // Load page-specific data
    switch (pageName) {
        case 'dashboard':
            console.log('Loading dashboard data...');
            loadDashboardData();
            break;
        case 'clinics':
            console.log('Loading clinics data...');
            loadClinicsData();
            break;
        case 'analytics':
            console.log('Loading analytics data...');
            loadAnalyticsData();
            break;
    }
}

async function loadDashboardData() {
    try {
        showLoading();
        console.log('Loading dashboard data...');
        
        const [summaryResponse, monthlyResponse, churnResponse, predictiveResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/api/summary`),
            fetch(`${API_BASE_URL}/api/metrics/monthly`),
            fetch(`${API_BASE_URL}/api/analytics/churn`),
            fetch(`${API_BASE_URL}/api/analytics/predictive`)
        ]);
        
        console.log('API responses:', {
            summary: summaryResponse.status,
            monthly: monthlyResponse.status,
            churn: churnResponse.status,
            predictive: predictiveResponse.status
        });
        
        if (!summaryResponse.ok || !monthlyResponse.ok || !churnResponse.ok || !predictiveResponse.ok) {
            throw new Error(`API request failed: ${summaryResponse.status} ${monthlyResponse.status} ${churnResponse.status} ${predictiveResponse.status}`);
        }
        
        const [summary, monthly, churn, predictive] = await Promise.all([
            summaryResponse.json(),
            monthlyResponse.json(),
            churnResponse.json(),
            predictiveResponse.json()
        ]);
        
        console.log('Data loaded successfully:', { summary, monthly, churn, predictive });
        
        appState.data.summary = summary;
        appState.data.monthlyMetrics = monthly;
        appState.data.churn = churn;
        appState.data.predictive = predictive;
        
        updateDashboardUI();
        updateDashboardCharts();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError(`Erro ao carregar dados do dashboard: ${error.message}`);
    } finally {
        hideLoading();
    }
}

async function loadClinicsData() {
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/api/clinics?limit=100`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch clinics data');
        }
        
        const data = await response.json();
        appState.data.clinics = data.clinics || [];
        
        // Initialize charts if not already done
        if (!chartsInitialized) {
            initializeCharts();
        }
        
        updateClinicsTable();
        
    } catch (error) {
        console.error('Error loading clinics data:', error);
        showError('Erro ao carregar dados das clínicas');
    } finally {
        hideLoading();
    }
}

async function loadAnalyticsData() {
    try {
        showLoading();
        
        const [trendResponse, predictiveResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/api/analytics/conversion-trend`),
            fetch(`${API_BASE_URL}/api/analytics/predictive`)
        ]);
        
        if (!trendResponse.ok || !predictiveResponse.ok) {
            throw new Error('Failed to fetch analytics data');
        }
        
        const [trend, predictive] = await Promise.all([
            trendResponse.json(),
            predictiveResponse.json()
        ]);
        
        appState.data.conversionTrend = trend;
        appState.data.predictive = predictive;
        
        // Initialize charts if not already done
        if (!chartsInitialized) {
            initializeCharts();
        }
        
        updateAnalyticsCharts();
        updateConversionSpeedBars();
        
    } catch (error) {
        console.error('Error loading analytics data:', error);
        showError('Erro ao carregar dados de análise');
    } finally {
        hideLoading();
    }
}

function updateDashboardUI() {
    const { summary } = appState.data;
    
    if (!summary) return;
    
    // Update metric cards
    if (elements.totalClinics) {
        elements.totalClinics.textContent = summary.total_clinicas?.toLocaleString() || '0';
    }
    
    if (elements.eligibleClinics) {
        elements.eligibleClinics.textContent = `${summary.elegiveis_para_analise || 0} elegíveis para análise`;
    }
    
    if (elements.churnRate) {
        const churn = appState.data.churn;
        if (churn && !churn.error) {
            elements.churnRate.textContent = `${(churn.taxa_churn * 100).toFixed(1)}%`;
        } else {
            elements.churnRate.textContent = '0%';
        }
    }
    
    if (elements.cancelledSubscriptions) {
        const churn = appState.data.churn;
        if (churn && !churn.error) {
            elements.cancelledSubscriptions.textContent = `${churn.assinaturas_canceladas || 0} canceladas`;
        } else {
            elements.cancelledSubscriptions.textContent = '0 canceladas';
        }
    }
    
    if (elements.conversions) {
        elements.conversions.textContent = summary.estatisticas_assinatura?.tem_assinatura || '0';
    }
    
    if (elements.conversionRate) {
        const rate = summary.estatisticas_assinatura?.taxa_conversao || 0;
        elements.conversionRate.textContent = `${(rate * 100).toFixed(1)}% taxa de conversão`;
    }
    
    if (elements.activeSubscriptions) {
        elements.activeSubscriptions.textContent = summary.estatisticas_assinatura?.assinaturas_ativas || '0';
    }
    
    // Update status breakdown
    if (elements.notStartedTrials) {
        elements.notStartedTrials.textContent = summary.estatisticas_teste?.nao_iniciados || '0';
    }
    
    if (elements.activeTrialsStatus) {
        elements.activeTrialsStatus.textContent = summary.estatisticas_teste?.ativos || '0';
    }
    
    if (elements.completedTrialsStatus) {
        elements.completedTrialsStatus.textContent = summary.estatisticas_teste?.concluidos || '0';
    }
    
    // Update activity stats
    if (elements.clinicsWithActivity) {
        elements.clinicsWithActivity.textContent = summary.estatisticas_atividade?.clinicas_com_atividade || '0';
    }
    
    if (elements.avgActivities) {
        elements.avgActivities.textContent = (summary.estatisticas_atividade?.media_atividades_por_clinica || 0).toFixed(1);
    }
    
    if (elements.avgValidActivities) {
        elements.avgValidActivities.textContent = (summary.estatisticas_atividade?.media_atividades_validas_por_clinica || 0).toFixed(1);
    }
}

function updateClinicsTable() {
    const { clinics } = appState.data;
    
    if (!elements.clinicsTableBody) return;
    
    if (clinics.length === 0) {
        elements.clinicsTableBody.innerHTML = '';
        if (elements.noClinics) {
            elements.noClinics.style.display = 'block';
        }
        return;
    }
    
    if (elements.noClinics) {
        elements.noClinics.style.display = 'none';
    }
    
    const tableHTML = clinics.map(clinic => `
        <tr>
            <td>
                <div>
                    <div class="font-medium">Clínica ${clinic.id_clinica}</div>
                    <div class="text-sm text-gray-500">ID: ${clinic.id_clinica}</div>
                </div>
            </td>
            <td>
                <div class="text-sm">${clinic.cidade}, ${clinic.estado}</div>
                <div class="text-sm text-gray-500">${clinic.regiao}</div>
            </td>
            <td class="text-sm">
                ${clinic.data_registro ? new Date(clinic.data_registro).toLocaleDateString('pt-BR') : '-'}
            </td>
            <td>
                ${getStatusBadge(clinic.status_teste, 'trial')}
            </td>
            <td>
                ${getStatusBadge(clinic.status_assinatura, 'subscription')}
            </td>
            <td class="text-sm">${clinic.total_atividades || 0}</td>
            <td class="text-sm">${clinic.dias_conversao ? `${clinic.dias_conversao} dias` : '-'}</td>
            <td class="text-sm">
                <button class="text-blue-600 hover:text-blue-900 flex items-center">
                    <i class="fas fa-eye mr-1"></i>
                    Ver
                </button>
            </td>
        </tr>
    `).join('');
    
    elements.clinicsTableBody.innerHTML = tableHTML;
}

function getStatusBadge(status, type) {
    const statusConfig = {
        trial: {
            'not_started': { class: 'not-started', label: 'Não Iniciado' },
            'active': { class: 'active', label: 'Ativo' },
            'completed': { class: 'completed', label: 'Concluído' }
        },
        subscription: {
            'none': { class: 'none', label: 'Sem Assinatura' },
            'active': { class: 'active', label: 'Ativa' },
            'cancelled': { class: 'cancelled', label: 'Cancelada' }
        }
    };
    
    const config = statusConfig[type]?.[status] || statusConfig[type]?.['none'] || { class: 'none', label: 'Desconhecido' };
    
    return `<span class="status-badge ${config.class}">${config.label}</span>`;
}

function filterClinics() {
    const searchTerm = elements.clinicSearch?.value.toLowerCase() || '';
    const statusFilter = elements.statusFilter?.value || 'all';
    const subscriptionFilter = elements.subscriptionFilter?.value || 'all';
    
    const filteredClinics = appState.data.clinics.filter(clinic => {
        // Fix field names to match API response
        const matchesSearch = (clinic.id_clinica && String(clinic.id_clinica).toLowerCase().includes(searchTerm)) ||
                             (clinic.cidade && String(clinic.cidade).toLowerCase().includes(searchTerm)) ||
                             (clinic.estado && String(clinic.estado).toLowerCase().includes(searchTerm));
        
        const matchesStatus = statusFilter === 'all' || clinic.status_teste === statusFilter;
        
        // Handle subscription filter
        let matchesSubscription = true;
        if (subscriptionFilter !== 'all') {
            if (subscriptionFilter === 'none') {
                matchesSubscription = !clinic.status_assinatura || clinic.status_assinatura === 'none';
            } else {
                matchesSubscription = clinic.status_assinatura === subscriptionFilter;
            }
        }
        
        return matchesSearch && matchesStatus && matchesSubscription;
    });
    
    // Update table with filtered data
    const originalClinics = appState.data.clinics;
    appState.data.clinics = filteredClinics;
    updateClinicsTable();
    appState.data.clinics = originalClinics;
}

function initializeCharts() {
    // Only initialize once
    if (chartsInitialized) return;
    
    // Destroy existing charts first
    destroyCharts();
    
    // Initialize empty charts
    if (elements.monthlyChart) {
        chartInstances.monthly = new Chart(elements.monthlyChart, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: {
                ...getChartOptions('line'),
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        display: true,
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Registros / Conversões'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Taxa de Conversão (%)'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }
    
    
    if (elements.conversionTrendChart) {
        chartInstances.conversionTrend = new Chart(elements.conversionTrendChart, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: {
                ...getChartOptions('line'),
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    
    if (elements.activityBreakdownChart) {
        chartInstances.activityBreakdown = new Chart(elements.activityBreakdownChart, {
            type: 'doughnut',
            data: { labels: [], datasets: [] },
            options: {
                ...getChartOptions('doughnut'),
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    
    // Initialize Predictive Metrics Chart
    if (elements.predictiveMetricsChart) {
        chartInstances.predictiveMetrics = new Chart(elements.predictiveMetricsChart, {
            type: 'doughnut',
            data: { labels: [], datasets: [] },
            options: {
                ...getChartOptions('doughnut'),
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    chartsInitialized = true;
}

function destroyCharts() {
    // Destroy existing chart instances to prevent memory leaks
    Object.keys(chartInstances).forEach(key => {
        if (chartInstances[key]) {
            chartInstances[key].destroy();
            chartInstances[key] = null;
        }
    });
}

function updateDashboardCharts() {
    // Debounce chart updates to prevent constant resizing
    if (chartUpdateTimeout) {
        clearTimeout(chartUpdateTimeout);
    }
    
    chartUpdateTimeout = setTimeout(() => {
        updateMonthlyChart();
        updateConversionTrendChart();
        updateActivityBreakdownChart();
    }, 100); // Wait 100ms before updating
}

function updateCharts() {
    // Debounce chart updates to prevent constant resizing
    if (chartUpdateTimeout) {
        clearTimeout(chartUpdateTimeout);
    }
    
    chartUpdateTimeout = setTimeout(() => {
        updateMonthlyChart();
        updateConversionTrendChart();
        updateActivityBreakdownChart();
        updatePredictiveMetricsChart();
    }, 100); // Wait 100ms before updating
}

function updateMonthlyChart() {
    const { monthlyMetrics } = appState.data;
    
    if (!chartInstances.monthly || !monthlyMetrics) return;
    
    const labels = monthlyMetrics.map(item => item.mes);
    const registrations = monthlyMetrics.map(item => item.registros);
    const conversions = monthlyMetrics.map(item => item.conversoes);
    const conversionRates = monthlyMetrics.map(item => item.taxa_conversao * 100);
    
    chartInstances.monthly.data = {
        labels: labels,
        datasets: [
            {
                label: 'Registros',
                data: registrations,
                borderColor: '#0ea5e9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                tension: 0.4,
                yAxisID: 'y'
            },
            {
                label: 'Conversões',
                data: conversions,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                tension: 0.4,
                yAxisID: 'y'
            },
            {
                label: 'Taxa de Conversão (%)',
                data: conversionRates,
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                yAxisID: 'y1',
                type: 'line'
            }
        ]
    };
    
    chartInstances.monthly.update('none'); // Disable animation to prevent scaling issues
}


function updateAnalyticsCharts() {
    // Use the full updateCharts function for analytics page
    updateCharts();
}

function updateConversionTrendChart() {
    const { conversionTrend } = appState.data;
    
    if (!chartInstances.conversionTrend || !conversionTrend) return;
    
    const labels = conversionTrend.map(item => item.mes);
    const conversionRates = conversionTrend.map(item => item.taxa_conversao * 100);
    const registrations = conversionTrend.map(item => item.registros);
    
    chartInstances.conversionTrend.data = {
        labels: labels,
        datasets: [
            {
                label: 'Taxa de Conversão (%)',
                data: conversionRates,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.4,
                yAxisID: 'y'
            },
            {
                label: 'Registros',
                data: registrations,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                yAxisID: 'y1'
            }
        ]
    };
    
    chartInstances.conversionTrend.options.scales = {
        y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
                display: true,
                text: 'Taxa de Conversão (%)'
            }
        },
        y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
                display: true,
                text: 'Registros'
            },
            grid: {
                drawOnChartArea: false,
            },
        }
    };
    
    chartInstances.conversionTrend.update('none'); // Disable animation
}


function updateActivityBreakdownChart() {
    if (!chartInstances.activityBreakdown) return;
    
    const activityData = [
        { name: 'Patient Management', value: 45, color: '#0ea5e9' },
        { name: 'Scheduling', value: 30, color: '#22c55e' },
        { name: 'Finance', value: 15, color: '#f59e0b' },
        { name: 'Others', value: 10, color: '#ef4444' }
    ];
    
    chartInstances.activityBreakdown.data = {
        labels: activityData.map(item => item.name),
        datasets: [{
            data: activityData.map(item => item.value),
            backgroundColor: activityData.map(item => item.color),
            borderWidth: 0
        }]
    };
    
    chartInstances.activityBreakdown.update('none'); // Disable animation
}


function updatePredictiveMetricsChart() {
    try {
        const { predictive } = appState.data;
        
        if (!chartInstances.predictiveMetrics || !predictive || !predictive.distribuicao_probabilidade_sucesso) return;
        
        const distribution = predictive.distribuicao_probabilidade_sucesso;
        const labels = Object.keys(distribution);
        const values = Object.values(distribution);
        
        const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6']; // Low, Medium, High, Very High
        
        chartInstances.predictiveMetrics.data = {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0
            }]
        };
        
        chartInstances.predictiveMetrics.update('none'); // Disable animation
    } catch (error) {
        console.error('Error updating predictive metrics chart:', error);
    }
}

function updateConversionSpeedBars() {
    if (!elements.conversionSpeedBars) return;
    
    const speedData = [
        { range: '0-7 dias', count: 120, percentage: 35 },
        { range: '8-30 dias', count: 150, percentage: 44 },
        { range: '31-60 dias', count: 50, percentage: 15 },
        { range: '60+ dias', count: 20, percentage: 6 }
    ];
    
    const barsHTML = speedData.map(item => `
        <div class="conversion-speed-item">
            <div class="conversion-speed-header">
                <span class="conversion-speed-label">${item.range}</span>
                <span class="conversion-speed-stats">${item.count} clinics (${item.percentage}%)</span>
            </div>
            <div class="conversion-speed-bar">
                <div class="conversion-speed-fill" style="width: ${item.percentage}%"></div>
            </div>
        </div>
    `).join('');
    
    elements.conversionSpeedBars.innerHTML = barsHTML;
}


function getChartOptions(type) {
    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        resizeDelay: 200, // Add small delay to prevent constant resizing
        layout: {
            padding: {
                top: 20,
                right: 20,
                bottom: 20,
                left: 20
            }
        },
        animation: {
            duration: 0 // Disable all animations
        },
        interaction: {
            intersect: false,
            mode: 'index'
        },
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    padding: 20,
                    usePointStyle: true
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false
            }
        },
        scales: {
            x: {
                display: true,
                grid: {
                    display: false
                },
                ticks: {
                    padding: 10
                }
            },
            y: {
                display: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)'
                },
                ticks: {
                    padding: 10
                }
            }
        }
    };
    
    if (type === 'doughnut') {
        return {
            responsive: true,
            maintainAspectRatio: false,
            resizeDelay: 200,
            layout: {
                padding: {
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20
                }
            },
            animation: {
                duration: 0 // Disable all animations
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        };
    }
    
    return baseOptions;
}

function showLoading() {
    appState.loading = true;
    if (elements.loadingOverlay) {
        elements.loadingOverlay.style.display = 'flex';
    }
}

function hideLoading() {
    appState.loading = false;
    if (elements.loadingOverlay) {
        elements.loadingOverlay.style.display = 'none';
    }
}

function showError(message) {
    console.error(message);
    // You could implement a toast notification or modal here
    alert(message);
}

function updateLastUpdateTime() {
    if (elements.lastUpdate) {
        elements.lastUpdate.textContent = new Date().toLocaleDateString('pt-BR');
    }
}

// Utility functions
function formatNumber(num) {
    return new Intl.NumberFormat('pt-BR').format(num);
}

function formatPercentage(num) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    }).format(num);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('pt-BR');
}

// Export functions for potential external use
window.CapimDashboard = {
    navigateToPage,
    loadDashboardData,
    loadClinicsData,
    loadAnalyticsData,
    appState
};
