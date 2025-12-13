// ================================
// 全局变量和状态管理
// ================================
let currentChartData = {};
let originalChartData = {};
let chartStates = {
    '512': { filteredData: null, colorScheme: 'default', config: {} },
    '514': { filteredData: null, colorScheme: 'default', config: {} },
    '522': { filteredData: null, colorScheme: 'default', config: {} },
    '533': { filteredData: null, colorScheme: 'default', config: {} },
    '544': { filteredData: null, colorScheme: 'default', config: {} }
};

// ================================
// 状态持久化管理
// ================================
class StateManager {
    constructor() {
        this.storageKey = 'chartVisualizationState';
        this.initializeState();
    }

    initializeState() {
        // 从localStorage加载状态
        const savedState = localStorage.getItem(this.storageKey);
        if (savedState) {
            try {
                const parsedState = JSON.parse(savedState);
                this.mergeState(parsedState);
                console.log('已加载保存的状态');
            } catch (e) {
                console.warn('状态加载失败，使用默认状态:', e);
            }
        }
    }

    mergeState(savedState) {
        // 合并保存的状态到当前状态
        Object.keys(savedState.chartStates || {}).forEach(chartId => {
            if (chartStates[chartId]) {
                chartStates[chartId] = { ...chartStates[chartId], ...savedState.chartStates[chartId] };
            }
        });

        // 合并保存的数据
        if (savedState.currentChartData) {
            Object.keys(savedState.currentChartData).forEach(chartId => {
                if (currentChartData[chartId]) {
                    currentChartData[chartId] = savedState.currentChartData[chartId];
                }
            });
        }
    }

    saveState() {
        const stateToSave = {
            chartStates: chartStates,
            currentChartData: currentChartData,
            timestamp: new Date().toISOString()
        };
        
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(stateToSave));
            console.log('状态已保存');
        } catch (e) {
            console.warn('状态保存失败:', e);
        }
    }

    clearState() {
        localStorage.removeItem(this.storageKey);
        console.log('状态已清除');
    }

    exportState() {
        const stateToExport = {
            chartStates: chartStates,
            currentChartData: currentChartData,
            timestamp: new Date().toISOString()
        };
        return JSON.stringify(stateToExport, null, 2);
    }

    importState(stateString) {
        try {
            const importedState = JSON.parse(stateString);
            this.mergeState(importedState);
            this.saveState();
            return true;
        } catch (e) {
            console.warn('状态导入失败:', e);
            return false;
        }
    }
}

// 创建全局状态管理器
const stateManager = new StateManager();

// ================================
// 图表数据初始化
// ================================
function initializeChartData() {
    // 5.1.2 产品销售数据
    currentChartData['512'] = {
        months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        productA: [20, 28, 23, 16, 29, 36, 39, 33, 31, 19, 21, 25],
        productB: [17, 22, 39, 26, 35, 23, 25, 27, 29, 38, 28, 20]
    };

    // 5.1.4 宠物数据
    currentChartData['514'] = {
        countries: ['中国', '加拿大', '巴西', '澳大利亚', '日本', '墨西哥', '俄罗斯', '韩国', '瑞士', '土耳其', '英国', '美国'],
        cats: [19, 33, 28, 29, 14, 24, 57, 6, 26, 15, 27, 39],
        dogs: [25, 33, 58, 39, 15, 64, 29, 23, 22, 11, 27, 50]
    };

    // 5.2.2 抖音用户数据
    currentChartData['522'] = {
        regions: ['一线城市', '二线城市', '三线城市', '四线及以外', '其他国家及地区'],
        growth: [51, 73, 99, 132, 45],
        distribution2017: [21, 35, 22, 19, 3],
        distribution2018: [13, 32, 27, 27, 1]
    };

    // 5.3.3 气象数据
    currentChartData['533'] = {
        months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        temperature: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2, 20.3, 33.4, 23.0, 16.5, 12.0, 6.2],
        precipitation: [2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3],
        evaporation: [2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3]
    };

    // 5.4.4 汽车销售数据
    currentChartData['544'] = {
        months: ['1月', '2月', '3月', '4月', '5月', '6月'],
        sales: [2150, 1050, 1560, 1480, 1530, 1490],
        cities: ['北京', '上海', '广州', '深圳', '浙江', '山东'],
        citySales: [83775, 62860, 59176, 64205, 48671, 39968]
    };

    // 深拷贝原始数据
    originalChartData = JSON.parse(JSON.stringify(currentChartData));
}

// ================================
// 数据筛选功能
// ================================

// 月份筛选 (5.1.2)
function toggleMonthRange(range, chartId) {
    const data = currentChartData[chartId];
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.monthRange = range;

    let monthIndices = [];
    switch(range) {
        case 'all': 
            chartStates[chartId].filteredData = null;
            updateChart(chartId);
            stateManager.saveState();
            return;
        case 'q1': monthIndices = [0,1,2]; break;
        case 'q2': monthIndices = [3,4,5]; break;
        case 'q3': monthIndices = [6,7,8]; break;
        case 'q4': monthIndices = [9,10,11]; break;
    }

    chartStates[chartId].filteredData = {
        months: monthIndices.map(i => data.months[i]),
        productA: monthIndices.map(i => data.productA[i]),
        productB: monthIndices.map(i => data.productB[i])
    };

    updateChart(chartId);
    stateManager.saveState();
}

// 宠物类型筛选 (5.1.4)
function togglePetType(type, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.petType = type;

    const data = currentChartData[chartId];
    if (type === 'both') {
        chartStates[chartId].filteredData = null;
    } else if (type === 'cats') {
        chartStates[chartId].filteredData = { 
            countries: data.countries,
            cats: data.cats,
            dogs: data.dogs.map(() => 0) // 隐藏狗数据
        };
    } else {
        chartStates[chartId].filteredData = { 
            countries: data.countries,
            cats: data.cats.map(() => 0), // 隐藏猫数据
            dogs: data.dogs
        };
    }

    updateChart(chartId);
    stateManager.saveState();
}

// 年份选择 (5.2.2)
function toggleYear(year, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.selectedYear = year;

    const data = currentChartData[chartId];
    
    if (year === 'both') {
        chartStates[chartId].filteredData = null;
    } else if (year === '2017') {
        chartStates[chartId].filteredData = {
            regions: data.regions,
            growth: data.growth,
            distribution2017: data.distribution2017,
            distribution2018: data.distribution2017.map(() => 0) // 隐藏2018数据
        };
    } else if (year === '2018') {
        chartStates[chartId].filteredData = {
            regions: data.regions,
            growth: data.growth,
            distribution2017: data.distribution2018.map(() => 0), // 隐藏2017数据
            distribution2018: data.distribution2018
        };
    }

    updateChart(chartId);
    stateManager.saveState();
}

// 季节筛选 (5.3.3)
function toggleSeason(season, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.selectedSeason = season;

    const data = currentChartData[chartId];
    let monthIndices = [];
    switch(season) {
        case 'all': 
            chartStates[chartId].filteredData = null;
            updateChart(chartId);
            stateManager.saveState();
            return;
        case 'spring': monthIndices = [2,3,4]; break;
        case 'summer': monthIndices = [5,6,7]; break;
        case 'autumn': monthIndices = [8,9,10]; break;
        case 'winter': monthIndices = [11,0,1]; break;
    }

    chartStates[chartId].filteredData = {
        months: monthIndices.map(i => data.months[i]),
        temperature: monthIndices.map(i => data.temperature[i]),
        precipitation: monthIndices.map(i => data.precipitation[i]),
        evaporation: monthIndices.map(i => data.evaporation[i])
    };

    updateChart(chartId);
    stateManager.saveState();
}

// 月份筛选 (5.4.4)
function toggleMonth(range, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const data = currentChartData[chartId];
    let monthIndices = [];
    switch(range) {
        case 'all': monthIndices = [0,1,2,3,4,5]; break;
        case 'q1': monthIndices = [0,1,2]; break;
        case 'q2': monthIndices = [3,4,5]; break;
        case 'single': 
            monthIndices = [prompt('请输入月份索引 (0-5):') || 0]; 
            break;
    }

    chartStates[chartId].filteredData = {
        months: monthIndices.map(i => data.months[i]),
        sales: monthIndices.map(i => data.sales[i])
    };

    updateChart(chartId);
}

// ================================
// 数据编辑功能
// ================================

function openDataEditor(chartId) {
    const modal = document.getElementById('dataEditorModal');
    const content = document.getElementById('dataEditorContent');
    
    // 保存当前编辑的图表ID到modal
    modal.dataset.currentChartId = chartId;
    
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    let html = '';

    switch(chartId) {
        case '512':
            html = `
                <table class="data-editor-table">
                    <thead>
                        <tr><th>月份</th><th>产品A</th><th>产品B</th></tr>
                    </thead>
                    <tbody>
                        ${data.months.map((month, i) => `
                            <tr>
                                <td>${month}</td>
                                <td><input type="number" value="${data.productA[i]}" data-field="productA" data-index="${i}"></td>
                                <td><input type="number" value="${data.productB[i]}" data-field="productB" data-index="${i}"></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            break;
        case '514':
            html = `
                <table class="data-editor-table">
                    <thead>
                        <tr><th>国家</th><th>猫咪比例(%)</th><th>狗狗比例(%)</th></tr>
                    </thead>
                    <tbody>
                        ${data.countries.map((country, i) => `
                            <tr>
                                <td>${country}</td>
                                <td><input type="number" value="${data.cats[i]}" data-field="cats" data-index="${i}"></td>
                                <td><input type="number" value="${data.dogs[i]}" data-field="dogs" data-index="${i}"></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            break;
        case '522':
            html = `
                <table class="data-editor-table">
                    <thead>
                        <tr><th>地区</th><th>增长倍数</th><th>2017分布(%)</th><th>2018分布(%)</th></tr>
                    </thead>
                    <tbody>
                        ${data.regions.map((region, i) => `
                            <tr>
                                <td>${region}</td>
                                <td><input type="number" value="${data.growth[i]}" data-field="growth" data-index="${i}"></td>
                                <td><input type="number" value="${data.distribution2017[i]}" data-field="distribution2017" data-index="${i}"></td>
                                <td><input type="number" value="${data.distribution2018[i]}" data-field="distribution2018" data-index="${i}"></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            break;
        case '533':
            html = `
                <table class="data-editor-table">
                    <thead>
                        <tr><th>月份</th><th>温度(°C)</th><th>降水量(ml)</th><th>蒸发量(ml)</th></tr>
                    </thead>
                    <tbody>
                        ${data.months.map((month, i) => `
                            <tr>
                                <td>${month}</td>
                                <td><input type="number" step="0.1" value="${data.temperature[i]}" data-field="temperature" data-index="${i}"></td>
                                <td><input type="number" step="0.1" value="${data.precipitation[i]}" data-field="precipitation" data-index="${i}"></td>
                                <td><input type="number" step="0.1" value="${data.evaporation[i]}" data-field="evaporation" data-index="${i}"></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            break;
        case '544':
            html = `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                    <div>
                        <h4>月度销售额(亿元)</h4>
                        <table class="data-editor-table">
                            <thead>
                                <tr><th>月份</th><th>销售额</th></tr>
                            </thead>
                            <tbody>
                                ${data.months.map((month, i) => `
                                    <tr>
                                        <td>${month}</td>
                                        <td><input type="number" value="${data.sales[i]}" data-field="sales" data-index="${i}"></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div>
                        <h4>城市销量(辆)</h4>
                        <table class="data-editor-table">
                            <thead>
                                <tr><th>城市</th><th>销量</th></tr>
                            </thead>
                            <tbody>
                                ${data.cities.map((city, i) => `
                                    <tr>
                                        <td>${city}</td>
                                        <td><input type="number" value="${data.citySales[i]}" data-field="citySales" data-index="${i}"></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            break;
    }

    content.innerHTML = html;
    modal.classList.add('active');
}

function closeDataEditor() {
    const modal = document.getElementById('dataEditorModal');
    modal.classList.remove('active');
}

function saveDataChanges() {
    const inputs = document.querySelectorAll('#dataEditorContent input');
    const modal = document.getElementById('dataEditorModal');
    const activeChart = modal.dataset.currentChartId || '512';
    
    let hasError = false;
    inputs.forEach(input => {
        const field = input.dataset.field;
        const index = parseInt(input.dataset.index);
        const value = parseFloat(input.value);
        
        if (isNaN(value)) {
            hasError = true;
            input.style.borderColor = 'red';
        } else {
            input.style.borderColor = '';
            
            if (chartStates[activeChart].filteredData) {
                chartStates[activeChart].filteredData[field][index] = value;
            } else {
                currentChartData[activeChart][field][index] = value;
            }
        }
    });

    if (hasError) {
        showNotification('请检查输入的数据格式', 'error');
        return;
    }

    // 重新渲染图表以反映数据变化
    recreateChartWithData(activeChart);
    closeDataEditor();
    showNotification('数据已保存', 'success');
    stateManager.saveState();
}

function resetData(chartId) {
    currentChartData[chartId] = JSON.parse(JSON.stringify(originalChartData[chartId]));
    chartStates[chartId].filteredData = null;
    updateChart(chartId);
    showNotification('数据已重置', 'info');
    stateManager.saveState();
}



// ================================
// 颜色自定义功能
// ================================

function openColorPicker(chartId) {
    const modal = document.getElementById('colorPickerModal');
    const content = document.getElementById('colorPickerContent');
    
    // 保存当前图表ID到modal
    modal.dataset.currentChartId = chartId;
    
    let html = '';
    switch(chartId) {
        case '512':
            html = `
                <div class="color-picker-group">
                    <h4>产品A颜色</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #FF6B6B;"></div>
                        <span class="color-label">主色调</span>
                        <input type="color" class="color-input" value="#FF6B6B" data-series="productA">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>产品B颜色</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #4ECDC4;"></div>
                        <span class="color-label">主色调</span>
                        <input type="color" class="color-input" value="#4ECDC4" data-series="productB">
                    </div>
                </div>
            `;
            break;
        case '514':
            html = `
                <div class="color-picker-group">
                    <h4>猫咪数据颜色</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #FFA500;"></div>
                        <span class="color-label">主色调</span>
                        <input type="color" class="color-input" value="#FFA500" data-series="cats">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>狗狗数据颜色</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #20B2AA;"></div>
                        <span class="color-label">主色调</span>
                        <input type="color" class="color-input" value="#20B2AA" data-series="dogs">
                    </div>
                </div>
            `;
            break;
        case '522':
            html = `
                <div class="color-picker-group">
                    <h4>增长倍数</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #20B2AA;"></div>
                        <span class="color-label">柱状图颜色</span>
                        <input type="color" class="color-input" value="#20B2AA" data-series="growth">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>2017年分布</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #2F4F4F;"></div>
                        <span class="color-label">饼图颜色</span>
                        <input type="color" class="color-input" value="#2F4F4F" data-series="2017">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>2018年分布</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #FF6347;"></div>
                        <span class="color-label">饼图颜色</span>
                        <input type="color" class="color-input" value="#FF6347" data-series="2018">
                    </div>
                </div>
            `;
            break;
        case '533':
            html = `
                <div class="color-picker-group">
                    <h4>温度线</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #e74c3c;"></div>
                        <span class="color-label">线条颜色</span>
                        <input type="color" class="color-input" value="#e74c3c" data-series="temperature">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>降水量</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #3498db;"></div>
                        <span class="color-label">柱状图颜色</span>
                        <input type="color" class="color-input" value="#3498db" data-series="precipitation">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>蒸发量</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #f39c12;"></div>
                        <span class="color-label">柱状图颜色</span>
                        <input type="color" class="color-input" value="#f39c12" data-series="evaporation">
                    </div>
                </div>
            `;
            break;
        case '544':
            html = `
                <div class="color-picker-group">
                    <h4>销售额</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #3299CC;"></div>
                        <span class="color-label">柱状图颜色</span>
                        <input type="color" class="color-input" value="#3299CC" data-series="sales">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>城市销量线</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #FF69B4;"></div>
                        <span class="color-label">线条颜色</span>
                        <input type="color" class="color-input" value="#FF69B4" data-series="citySales">
                    </div>
                </div>
                <div class="color-picker-group">
                    <h4>堆叠面积图</h4>
                    <div class="color-picker-item">
                        <div class="color-preview" style="background: #9999FF;"></div>
                        <span class="color-label">填充颜色</span>
                        <input type="color" class="color-input" value="#9999FF" data-series="stacked">
                    </div>
                </div>
            `;
            break;
    }

    content.innerHTML = html;
    modal.classList.add('active');

    // 添加颜色预览同步
    const colorInputs = content.querySelectorAll('.color-input');
    const colorPreviews = content.querySelectorAll('.color-preview');
    
    colorInputs.forEach((input, index) => {
        input.addEventListener('input', function() {
            colorPreviews[index].style.background = this.value;
        });
    });
}

function closeColorPicker() {
    const modal = document.getElementById('colorPickerModal');
    modal.classList.remove('active');
}

function applyColorChanges() {
    const inputs = document.querySelectorAll('#colorPickerContent .color-input');
    const modal = document.getElementById('colorPickerModal');
    const activeChart = modal.dataset.currentChartId || '512';
    
    const colorSettings = {};
    inputs.forEach(input => {
        colorSettings[input.dataset.series] = input.value;
    });

    chartStates[activeChart].colorSettings = colorSettings;
    
    // 重新创建图表以应用新的颜色设置
    recreateChartWithColors(activeChart);
    
    closeColorPicker();
    showNotification('颜色已应用', 'success');
}

function applyColorScheme(scheme, chartId) {
    const schemes = {
        default: { default: true },
        contrast: { default: false, highContrast: true },
        warm: { default: false, warmColors: true },
        nature: { default: false, natureColors: true },
        vibrant: { default: false, vibrantColors: true },
        gradient: { default: false, gradientColors: true },
        monochrome: { default: false, monochromeColors: true },
        weather: { default: false, weatherColors: true },
        thermal: { default: false, thermalColors: true },
        rainbow: { default: false, rainbowColors: true },
        business: { default: false, businessColors: true },
        automotive: { default: false, automotiveColors: true }
    };

    chartStates[chartId].colorScheme = scheme;
    chartStates[chartId].colorSettings = schemes[scheme];
    updateChart(chartId);
    showNotification(`已应用${scheme}配色方案`, 'success');
}

// ================================
// 图表配置功能
// ================================

function toggleGrid(chartId) {
    chartStates[chartId].config.showGrid = !chartStates[chartId].config.showGrid;
    updateChart(chartId);
}

function toggleLegend(chartId) {
    chartStates[chartId].config.legendPosition = 
        chartStates[chartId].config.legendPosition === 'top' ? 'right' : 'top';
    updateChart(chartId);
}

function toggleAnimation(chartId) {
    chartStates[chartId].config.animation = !chartStates[chartId].config.animation;
    updateChart(chartId);
}

function toggleValues(chartId) {
    chartStates[chartId].config.showValues = !chartStates[chartId].config.showValues;
    updateChart(chartId);
}

function toggleScale(chartId) {
    chartStates[chartId].config.logScale = !chartStates[chartId].config.logScale;
    updateChart(chartId);
}

function exportChart(chartId) {
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    const csvContent = convertToCSV(data);
    downloadCSV(csvContent, `chart_${chartId}_data.csv`);
    showNotification('数据已导出', 'success');
}

// ================================
// 工具函数
// ================================

function convertToCSV(data) {
    const headers = Object.keys(data);
    const rows = headers.map(header => {
        if (Array.isArray(data[header])) {
            return data[header].map((value, index) => {
                let row = [];
                headers.forEach(h => {
                    if (Array.isArray(data[h])) {
                        row.push(data[h][index] || '');
                    }
                });
                return row.join(',');
            }).join('\n');
        }
        return '';
    });

    return headers.join(',') + '\n' + rows[0];
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10001;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function getActiveChartId() {
    // 获取当前活动的图表ID
    // 通过查找被点击的按钮所在的图表section来确定
    const activeSection = document.querySelector('.chart-section:hover');
    if (activeSection) {
        const sectionId = activeSection.id;
        return sectionId.replace('section-', '');
    }
    
    // 如果没有hover状态，查找最近的模态框相关图表
    const modal = document.getElementById('colorPickerModal');
    if (modal && modal.classList.contains('active')) {
        // 从modal的数据属性或其他方式获取当前图表ID
        return modal.dataset.currentChartId || '512';
    }
    
    // 默认返回第一个图表
    return '512';
}

// 添加工具函数
function resetChart(chartId) {
    // 重置图表视图
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    updateChart(chartId);
    showNotification('图表已重置', 'info');
}

function downloadChart(chartId) {
    // 下载图表为图片
    Plotly.downloadImage(chartId, {
        format: 'png',
        width: 1200,
        height: 800,
        filename: `chart_${chartId}_${new Date().getTime()}`
    });
}

function toggleFullscreen(chartId) {
    // 切换全屏显示
    const chartElement = document.getElementById(chartId);
    if (!document.fullscreenElement) {
        chartElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

function toggleWeatherData(dataType, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const data = currentChartData[chartId];
    if (dataType === 'all') {
        chartStates[chartId].filteredData = null;
    } else {
        // 这里可以添加具体的数据类型筛选逻辑
        chartStates[chartId].filteredData = { dataType: dataType };
    }

    updateChart(chartId);
}

function toggleRegionAll(chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    chartStates[chartId].filteredData = null;
    updateChart(chartId);
}

function randomizeData(chartId) {
    const data = currentChartData[chartId];
    
    Object.keys(data).forEach(key => {
        if (Array.isArray(data[key])) {
            if (data[key].length > 0 && typeof data[key][0] === 'number') {
                const min = Math.min(...data[key]);
                const max = Math.max(...data[key]);
                data[key] = data[key].map(() => 
                    Math.floor(Math.random() * (max - min + 1)) + min
                );
            }
        }
    });

    recreateChartWithData(chartId);
    showNotification('已生成随机数据', 'success');
    stateManager.saveState();
}

function toggleGrowthChart(show, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    chartStates[chartId].config.showGrowth = show === 'true';
    updateChart(chartId);
}

function toggleDistribution(show, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    chartStates[chartId].config.showDistribution = show === 'true';
    updateChart(chartId);
}

function toggleBaseline(show, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    chartStates[chartId].config.showBaseline = show === 'true';
    updateChart(chartId);
}

// ================================
// 图表更新函数
// ================================

function updateChart(chartId) {
    // 根据图表ID和数据状态更新图表
    console.log(`更新图表 ${chartId}`);
    // 调用具体的图表更新函数
    recreateChartWithData(chartId);
}

function recreateChartWithData(chartId) {
    // 根据当前数据重新创建图表
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    const colorSettings = chartStates[chartId].colorSettings || {};
    
    let traces, layout;
    
    switch(chartId) {
        case '512':
            traces = [
                {
                    x: data.months,
                    y: data.productA,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '产品A',
                    line: { color: colorSettings.productA || 'magenta', dash: 'dash' },
                    marker: { color: colorSettings.productA || 'magenta', size: 8 },
                    text: data.productA.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'top center'
                },
                {
                    x: data.months,
                    y: data.productB,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '产品B',
                    line: { color: colorSettings.productB || 'green', dash: 'dash' },
                    marker: { color: colorSettings.productB || 'green', size: 8 },
                    text: data.productB.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'top center'
                }
            ];
            layout = {
                title: '产品A与产品B的销售额分析',
                height: 800,
                showlegend: true,
                grid: { rows: 2, columns: 2, pattern: 'independent' },
                legend: { x: 0.5, y: 0.85, bgcolor: 'rgba(255,255,255,0.9)', bordercolor: 'black', borderwidth: 1 },
                xaxis: { title: '月份', range: [-0.5, 11.5], showgrid: false, domain: [0, 1], anchor: 'y' },
                yaxis: { title: '销售额(亿元)', range: [10, 45], showgrid: false, domain: [0.5, 1], anchor: 'x' },
                margin: { t: 60, r: 50, b: 50, l: 60 }
            };
            
            // 添加子图（饼图）
            traces.push(
                {
                    labels: data.months,
                    values: data.productA,
                    type: 'pie',
                    name: '产品A销售额',
                    marker: { colors: generateColorPalette(colorSettings.productA || 'magenta') },
                    domain: { x: [0, 0.45], y: [0, 0.35] },
                    xaxis: 'x2',
                    yaxis: 'y2'
                },
                {
                    labels: data.months,
                    values: data.productB,
                    type: 'pie',
                    name: '产品B销售额',
                    marker: { colors: generateColorPalette(colorSettings.productB || 'green') },
                    domain: { x: [0.55, 1], y: [0, 0.35] },
                    xaxis: 'x3',
                    yaxis: 'y3'
                }
            );
            break;
            
        case '514':
            // 计算正确的范围，处理零值情况
            const catsMax = Math.max(...data.cats);
            const dogsMax = Math.max(...data.dogs);
            const catsRange = catsMax > 0 ? [0, catsMax + 10] : [0, 70];
            const dogsRange = dogsMax > 0 ? [0, dogsMax + 10] : [0, 70];
            
            traces = [
                {
                    y: data.countries,
                    x: data.cats,
                    type: 'bar',
                    orientation: 'h',
                    name: '养猫人群比例',
                    marker: { color: colorSettings.cats || '#FFA500' },
                    text: data.cats.map(val => val > 0 ? val.toString() : ''),
                    textfont: { size: 10 },
                    textposition: 'outside',
                    visible: data.cats.some(val => val > 0)
                },
                {
                    y: data.countries,
                    x: data.dogs,
                    type: 'bar',
                    orientation: 'h',
                    name: '养狗人群比例',
                    marker: { color: colorSettings.dogs || '#20B2AA' },
                    text: data.dogs.map(val => val > 0 ? val.toString() : ''),
                    textfont: { size: 10 },
                    textposition: 'outside',
                    visible: data.dogs.some(val => val > 0)
                }
            ];
            layout = {
                title: '部分国家养猫与养狗人群比例',
                height: 800,
                showlegend: true,
                legend: { x: 0.5, y: 0.95, bgcolor: 'rgba(255,255,255,0.9)', bordercolor: 'black', borderwidth: 1 },
                grid: { rows: 2, columns: 1, pattern: 'independent' },
                barmode: 'group',
                xaxis: { title: '人群比例(%)', range: catsRange, showgrid: false, domain: [0, 1], anchor: 'y' },
                yaxis: { showgrid: false, domain: [0.5, 1], anchor: 'x' },
                xaxis2: { title: '人群比例(%)', range: dogsRange, showgrid: false, domain: [0, 1], anchor: 'y2' },
                yaxis2: { showgrid: false, domain: [0, 0.45], anchor: 'x2' },
                margin: { t: 80, r: 50, b: 50, l: 80 }
            };
            break;
            
        case '522':
            traces = [
                {
                    x: data.regions,
                    y: data.growth,
                    type: 'bar',
                    name: '增长倍数',
                    marker: { color: colorSettings.growth || '#20B2AA' },
                    text: data.growth.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'outside',
                    width: 0.5
                }
            ];
            layout = {
                title: '抖音2017年与2018年用户分析',
                height: 800,
                showlegend: false,
                grid: { rows: 3, columns: 2, pattern: 'independent' },
                xaxis: { domain: [0, 1], anchor: 'y' },
                yaxis: { title: '增长倍数', range: [0, Math.max(...data.growth) + 20], domain: [0.4, 1], anchor: 'x' },
                margin: { t: 50, r: 50, b: 50, l: 80 },
                shapes: [
                    {
                        type: 'line',
                        x0: -0.5,
                        y0: 75,
                        x1: 4.5,
                        y1: 75,
                        line: { color: 'gray', dash: 'dash', width: 1 },
                        xref: 'x',
                        yref: 'y'
                    }
                ]
            };
            
            // 添加子图（饼图）
            traces.push(
                {
                    labels: data.regions,
                    values: data.distribution2017,
                    type: 'pie',
                    name: '2017年用户地区分布',
                    marker: { colors: generateColorPalette(colorSettings['2017'] || '#2F4F4F') },
                    domain: { x: [0, 0.45], y: [0, 0.25] },
                    xaxis: 'x2',
                    yaxis: 'y2'
                },
                {
                    labels: data.regions,
                    values: data.distribution2018,
                    type: 'pie',
                    name: '2018年用户地区分布',
                    marker: { colors: generateColorPalette(colorSettings['2018'] || '#FF6347') },
                    domain: { x: [0.55, 1], y: [0, 0.25] },
                    xaxis: 'x3',
                    yaxis: 'y3'
                }
            );
            break;
            
        case '533':
            traces = [
                {
                    x: data.months,
                    y: data.evaporation,
                    type: 'bar',
                    name: '蒸发量',
                    marker: { color: colorSettings.evaporation || 'orange' }
                },
                {
                    x: data.months,
                    y: data.precipitation,
                    type: 'bar',
                    name: '降水量',
                    marker: { color: colorSettings.precipitation || 'green' }
                },
                {
                    x: data.months,
                    y: data.temperature,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '平均气温',
                    line: { color: colorSettings.temperature || 'magenta', width: 2 },
                    marker: { color: colorSettings.temperature || 'magenta', size: 6 },
                    yaxis: 'y2'
                }
            ];
            layout = {
                title: '平均气温与降水量、蒸发量的关系',
                height: 500,
                showlegend: true,
                legend: { x: 0.5, y: 0.95, bgcolor: 'rgba(255,255,255,0.8)', bordercolor: 'black', borderwidth: 1 },
                barmode: 'stack',
                xaxis: { title: '月份', showgrid: false },
                yaxis: { title: '水量 (ml)', showgrid: false },
                yaxis2: { title: '气温(°C)', overlaying: 'y', side: 'right', showgrid: false },
                margin: { t: 50, r: 80, b: 50, l: 80 }
            };
            break;
            
        case '544':
            traces = [
                {
                    x: data.months,
                    y: data.sales,
                    type: 'bar',
                    name: '销售额',
                    marker: { color: colorSettings.sales || '#3299CC' },
                    width: 0.5
                },
                {
                    x: data.cities,
                    y: data.citySales,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '销量',
                    line: { color: colorSettings.citySales || 'magenta', dash: 'dash', width: 2 },
                    marker: { color: colorSettings.citySales || 'magenta', size: 8 }
                },
                {
                    x: data.cities,
                    y: data.citySales,
                    type: 'scatter',
                    mode: 'none',
                    fill: 'tozeroy',
                    name: '堆叠销量',
                    fillcolor: colorSettings.stacked || '#9999FF'
                }
            ];
            layout = {
                title: '2018年上半年某品牌汽车销售情况',
                height: 800,
                showlegend: false,
                grid: { rows: 3, columns: 1, pattern: 'independent' },
                xaxis: { title: '月份', domain: [0, 1], showgrid: false, anchor: 'y' },
                yaxis: { title: '销售额(亿元)', domain: [0.65, 1], showgrid: false, anchor: 'x' },
                xaxis2: { title: '城市', showgrid: false, domain: [0, 1], anchor: 'y2' },
                yaxis2: { title: '销量(辆)', domain: [0.3, 0.6], showgrid: false, anchor: 'x2' },
                xaxis3: { title: '城市', showgrid: false, domain: [0, 1], anchor: 'y3' },
                yaxis3: { title: '销量(辆)', domain: [0, 0.25], showgrid: false, anchor: 'x3' },
                margin: { t: 50, r: 50, b: 80, l: 80 }
            };
            break;
    }
    
    // 重新创建图表
    Plotly.newPlot('chart' + chartId, traces, layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        setTimeout(() => {
            Plotly.Plots.resize('chart' + chartId);
        }, 200);
    });
}

function recreateChartWithColors(chartId) {
    // 根据颜色设置重新创建图表
    const colorSettings = chartStates[chartId].colorSettings || {};
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    
    let traces, layout;
    
    switch(chartId) {
        case '512':
            // 产品销售图表
            traces = [
                {
                    x: data.months,
                    y: data.productA,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '产品A',
                    line: { color: colorSettings.productA || 'magenta', dash: 'dash' },
                    marker: { color: colorSettings.productA || 'magenta', size: 8 },
                    text: data.productA.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'top center'
                },
                {
                    x: data.months,
                    y: data.productB,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '产品B',
                    line: { color: colorSettings.productB || 'green', dash: 'dash' },
                    marker: { color: colorSettings.productB || 'green', size: 8 },
                    text: data.productB.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'top center'
                }
            ];
            layout = {
                title: '产品A与产品B的销售额分析',
                height: 800,
                showlegend: true,
                grid: { rows: 2, columns: 2, pattern: 'independent' },
                legend: { x: 0.5, y: 0.85, bgcolor: 'rgba(255,255,255,0.9)', bordercolor: 'black', borderwidth: 1 },
                xaxis: { title: '月份', range: [-0.5, 11.5], showgrid: false, domain: [0, 1], anchor: 'y' },
                yaxis: { title: '销售额(亿元)', range: [10, 45], showgrid: false, domain: [0.5, 1], anchor: 'x' },
                margin: { t: 60, r: 50, b: 50, l: 60 }
            };
            
            // 添加子图（饼图）
            traces.push(
                {
                    labels: data.months,
                    values: data.productA,
                    type: 'pie',
                    name: '产品A销售额',
                    marker: { colors: generateColorPalette(colorSettings.productA || 'magenta') },
                    domain: { x: [0, 0.45], y: [0, 0.35] },
                    xaxis: 'x2',
                    yaxis: 'y2'
                },
                {
                    labels: data.months,
                    values: data.productB,
                    type: 'pie',
                    name: '产品B销售额',
                    marker: { colors: generateColorPalette(colorSettings.productB || 'green') },
                    domain: { x: [0.55, 1], y: [0, 0.35] },
                    xaxis: 'x3',
                    yaxis: 'y3'
                }
            );
            break;
            
        case '514':
            // 宠物比例图表
            traces = [
                {
                    y: data.countries,
                    x: data.cats,
                    type: 'bar',
                    orientation: 'h',
                    name: '养猫人群比例',
                    marker: { color: colorSettings.cats || '#FFA500' },
                    text: data.cats.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'outside'
                },
                {
                    y: data.countries,
                    x: data.dogs,
                    type: 'bar',
                    orientation: 'h',
                    name: '养狗人群比例',
                    marker: { color: colorSettings.dogs || '#20B2AA' },
                    text: data.dogs.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'outside'
                }
            ];
            layout = {
                title: '部分国家养猫与养狗人群比例',
                height: 800,
                showlegend: false,
                grid: { rows: 2, columns: 1, pattern: 'independent' },
                barmode: 'group',
                xaxis: { title: '人群比例(%)', range: [0, Math.max(...data.cats) + 10], showgrid: false, domain: [0, 1], anchor: 'y' },
                yaxis: { showgrid: false, domain: [0.5, 1], anchor: 'x' },
                xaxis2: { title: '人群比例(%)', range: [0, Math.max(...data.dogs) + 10], showgrid: false, domain: [0, 1], anchor: 'y2' },
                yaxis2: { showgrid: false, domain: [0, 0.45], anchor: 'x2' },
                margin: { t: 80, r: 50, b: 50, l: 80 }
            };
            break;
            
        case '522':
            // 抖音用户图表
            traces = [
                {
                    x: data.regions,
                    y: data.growth,
                    type: 'bar',
                    name: '增长倍数',
                    marker: { color: colorSettings.growth || '#20B2AA' },
                    text: data.growth.map(val => val.toString()),
                    textfont: { size: 10 },
                    textposition: 'outside',
                    width: 0.5
                }
            ];
            layout = {
                title: '抖音2017年与2018年用户分析',
                height: 800,
                showlegend: false,
                grid: { rows: 3, columns: 2, pattern: 'independent' },
                xaxis: { domain: [0, 1], anchor: 'y' },
                yaxis: { title: '增长倍数', range: [0, Math.max(...data.growth) + 20], domain: [0.4, 1], anchor: 'x' },
                margin: { t: 50, r: 50, b: 50, l: 80 }
            };
            
            // 添加子图（饼图）
            traces.push(
                {
                    labels: data.regions,
                    values: data.distribution2017,
                    type: 'pie',
                    name: '2017年用户地区分布',
                    marker: { colors: generateColorPalette(colorSettings['2017'] || '#2F4F4F') },
                    domain: { x: [0, 0.45], y: [0, 0.25] },
                    xaxis: 'x2',
                    yaxis: 'y2'
                },
                {
                    labels: data.regions,
                    values: data.distribution2018,
                    type: 'pie',
                    name: '2018年用户地区分布',
                    marker: { colors: generateColorPalette(colorSettings['2018'] || '#FF6347') },
                    domain: { x: [0.55, 1], y: [0, 0.25] },
                    xaxis: 'x3',
                    yaxis: 'y3'
                }
            );
            break;
            
        case '533':
            // 气象数据图表
            traces = [
                {
                    x: data.months,
                    y: data.evaporation,
                    type: 'bar',
                    name: '蒸发量',
                    marker: { color: colorSettings.evaporation || 'orange' }
                },
                {
                    x: data.months,
                    y: data.precipitation,
                    type: 'bar',
                    name: '降水量',
                    marker: { color: colorSettings.precipitation || 'green' }
                },
                {
                    x: data.months,
                    y: data.temperature,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '平均气温',
                    line: { color: colorSettings.temperature || 'magenta', width: 2 },
                    marker: { color: colorSettings.temperature || 'magenta', size: 6 },
                    yaxis: 'y2'
                }
            ];
            layout = {
                title: '平均气温与降水量、蒸发量的关系',
                height: 500,
                showlegend: true,
                legend: { x: 0.5, y: 0.95, bgcolor: 'rgba(255,255,255,0.8)', bordercolor: 'black', borderwidth: 1 },
                barmode: 'stack',
                xaxis: { title: '月份', showgrid: false },
                yaxis: { title: '水量 (ml)', showgrid: false },
                yaxis2: { title: '气温(°C)', overlaying: 'y', side: 'right', showgrid: false },
                margin: { t: 50, r: 80, b: 50, l: 80 }
            };
            break;
            
        case '544':
            // 汽车销售图表
            traces = [
                {
                    x: data.months,
                    y: data.sales,
                    type: 'bar',
                    name: '销售额',
                    marker: { color: colorSettings.sales || '#3299CC' },
                    width: 0.5
                },
                {
                    x: data.cities,
                    y: data.citySales,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: '销量',
                    line: { color: colorSettings.citySales || 'magenta', dash: 'dash', width: 2 },
                    marker: { color: colorSettings.citySales || 'magenta', size: 8 }
                },
                {
                    x: data.cities,
                    y: data.citySales,
                    type: 'scatter',
                    mode: 'none',
                    fill: 'tozeroy',
                    name: '堆叠销量',
                    fillcolor: colorSettings.stacked || '#9999FF'
                }
            ];
            layout = {
                title: '2018年上半年某品牌汽车销售情况',
                height: 800,
                showlegend: false,
                grid: { rows: 3, columns: 1, pattern: 'independent' },
                xaxis: { title: '月份', domain: [0, 1], showgrid: false, anchor: 'y' },
                yaxis: { title: '销售额(亿元)', domain: [0.65, 1], showgrid: false, anchor: 'x' },
                xaxis2: { title: '城市', showgrid: false, domain: [0, 1], anchor: 'y2' },
                yaxis2: { title: '销量(辆)', domain: [0.3, 0.6], showgrid: false, anchor: 'x2' },
                xaxis3: { title: '城市', showgrid: false, domain: [0, 1], anchor: 'y3' },
                yaxis3: { title: '销量(辆)', domain: [0, 0.25], showgrid: false, anchor: 'x3' },
                margin: { t: 50, r: 50, b: 80, l: 80 }
            };
            break;
    }
    
    // 重新创建图表
    Plotly.newPlot('chart' + chartId, traces, layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        setTimeout(() => {
            Plotly.Plots.resize('chart' + chartId);
        }, 200);
    });
}

// 生成颜色调色板函数
function generateColorPalette(baseColor) {
    // 根据基础颜色生成12色调色板
    const palette = [];
    for (let i = 0; i < 12; i++) {
        const hue = (parseInt(baseColor.slice(1, 3), 16) + i * 15) % 255;
        const saturation = 70 + (i % 3) * 10;
        const lightness = 50 + (i % 2) * 10;
        palette.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
    }
    return palette;
}

// ================================
// 数据筛选和排序功能
// ================================

// 已在上文定义togglePetType函数

function toggleSortOrder(order, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.sortOrder = order;

    const data = currentChartData[chartId];
    
    if (chartId === '514') {
        let indices = [...Array(data.countries.length).keys()];
        
        switch(order) {
            case 'cats-desc':
                indices.sort((a, b) => data.cats[b] - data.cats[a]);
                break;
            case 'dogs-desc':
                indices.sort((a, b) => data.dogs[b] - data.dogs[a]);
                break;
            case 'difference':
                indices.sort((a, b) => 
                    Math.abs(data.dogs[b] - data.cats[b]) - Math.abs(data.dogs[a] - data.cats[a])
                );
                break;
        }
        
        chartStates[chartId].filteredData = {
            countries: indices.map(i => data.countries[i]),
            cats: indices.map(i => data.cats[i]),
            dogs: indices.map(i => data.dogs[i])
        };
    }
    
    recreateChartWithData(chartId);
    stateManager.saveState();
}

// 已在上文定义toggleYear函数

// 已在上文定义toggleSeason函数

function toggleWeatherData(dataType, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.selectedDataType = dataType;

    const data = currentChartData[chartId];
    if (dataType === 'all') {
        chartStates[chartId].filteredData = null;
    } else {
        // 根据数据类型筛选显示相应的数据
        switch(dataType) {
            case 'temp': // 仅显示气温
                chartStates[chartId].filteredData = {
                    months: data.months,
                    temperature: data.temperature,
                    precipitation: data.precipitation.map(() => 0), // 隐藏降水量
                    evaporation: data.evaporation.map(() => 0) // 隐藏蒸发量
                };
                break;
            case 'precipitation': // 仅显示降水量
                chartStates[chartId].filteredData = {
                    months: data.months,
                    temperature: data.temperature.map(() => 0), // 隐藏气温
                    precipitation: data.precipitation,
                    evaporation: data.evaporation.map(() => 0) // 隐藏蒸发量
                };
                break;
            case 'evaporation': // 仅显示蒸发量
                chartStates[chartId].filteredData = {
                    months: data.months,
                    temperature: data.temperature.map(() => 0), // 隐藏气温
                    precipitation: data.precipitation.map(() => 0), // 隐藏降水量
                    evaporation: data.evaporation
                };
                break;
        }
    }

    updateChart(chartId);
    stateManager.saveState();
}

function toggleRegion(region, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 保存配置状态
    chartStates[chartId].config.selectedRegion = region;

    const data = currentChartData[chartId];
    
    if (region === 'all') {
        chartStates[chartId].filteredData = null;
    } else {
        let regionIndices = [];
        
        if (chartId === '522') { // 抖音图表的地区筛选
            switch(region) {
                case 'tier1': // 一二线城市
                    regionIndices = [0, 1]; // 一线城市、二线城市
                    break;
                case 'tier3': // 三四线城市
                    regionIndices = [2, 3]; // 三线城市、四线及以外
                    break;
                case 'other': // 其他地区
                    regionIndices = [4]; // 其他国家及地区
                    break;
            }
            
            chartStates[chartId].filteredData = {
                regions: regionIndices.map(i => data.regions[i]),
                growth: regionIndices.map(i => data.growth[i]),
                distribution2017: regionIndices.map(i => data.distribution2017[i]),
                distribution2018: regionIndices.map(i => data.distribution2018[i])
            };
        } else if (chartId === '544') { // 汽车图表的地区筛选
            switch(region) {
                case 'tier1': // 一线城市
                    regionIndices = [0, 1]; // 北京、上海
                    break;
                case 'tier2': // 二线城市
                    regionIndices = [2, 3]; // 广州、深圳
                    break;
                case 'other': // 其他地区
                    regionIndices = [4, 5]; // 浙江、山东
                    break;
            }
            
            chartStates[chartId].filteredData = {
                months: data.months,
                sales: data.sales, // 月度销售不受地区筛选影响
                cities: regionIndices.map(i => data.cities[i]),
                citySales: regionIndices.map(i => data.citySales[i])
            };
        }
    }

    updateChart(chartId);
    stateManager.saveState();
}

function toggleMonth(range, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const data = currentChartData[chartId];
    let monthIndices = [];
    switch(range) {
        case 'all': monthIndices = [0,1,2,3,4,5]; break;
        case 'q1': monthIndices = [0,1,2]; break;
        case 'q2': monthIndices = [3,4,5]; break;
        case 'single': 
            monthIndices = [prompt('请输入月份索引 (0-5):') || 0]; 
            break;
    }

    if (range === 'single' && monthIndices[0] !== null) {
        const idx = parseInt(monthIndices[0]);
        if (idx >= 0 && idx < 6) {
            monthIndices = [idx];
        }
    }

    chartStates[chartId].filteredData = {
        months: monthIndices.map(i => data.months[i]),
        sales: monthIndices.map(i => data.sales[i])
    };

    recreateChartWithData(chartId);
}

function toggleViewMode(mode, chartId) {
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    chartStates[chartId].config.viewMode = mode;
    recreateChartWithData(chartId);
}

// ================================
// 特殊功能函数
// ================================

function simulateGrowth(chartId) {
    const data = currentChartData[chartId];
    data.growth = data.growth.map(value => value * (0.8 + Math.random() * 0.4));
    recreateChartWithData(chartId);
    showNotification('已模拟增长数据', 'success');
}

function weatherForecast(chartId) {
    const data = currentChartData[chartId];
    data.temperature = data.temperature.map(temp => temp + (Math.random() - 0.5) * 5);
    data.precipitation = data.precipitation.map(prec => Math.max(0, prec + (Math.random() - 0.5) * 20));
    data.evaporation = data.evaporation.map(evap => Math.max(0, evap + (Math.random() - 0.5) * 15));
    updateChart(chartId);
    showNotification('已生成天气预报数据', 'success');
}

function simulateSales(chartId) {
    const data = currentChartData[chartId];
    data.sales = data.sales.map(sale => Math.max(100, sale * (0.7 + Math.random() * 0.6)));
    data.citySales = data.citySales.map(sale => Math.max(1000, sale * (0.7 + Math.random() * 0.6)));
    updateChart(chartId);
    showNotification('已模拟销售数据', 'success');
}

// ================================
// 初始化
// ================================

document.addEventListener('DOMContentLoaded', function() {
    initializeChartData();
    
    // 检查Plotly是否已加载
    if (typeof Plotly !== 'undefined') {
        createAllCharts();
        
        // 恢复保存的状态
        setTimeout(() => {
            restoreAllStates();
            console.log('图表初始化完成');
        }, 500);
    } else {
        console.warn('Plotly.js 未加载，请确保脚本正确引用');
    }
});

// 恢复所有状态
function restoreAllStates() {
    Object.keys(chartStates).forEach(chartId => {
        const state = chartStates[chartId];
        
        // 恢复子图显示状态
        const checkbox = document.getElementById('toggleSubplots' + chartId);
        const chartDiv = document.getElementById('chart' + chartId);
        
        if (checkbox && chartDiv) {
            // 根据状态设置子图显示
            const showSubplots = state.config && state.config.showSubplots;
            checkbox.checked = showSubplots || false;
            
            // 设置容器CSS类
            if (showSubplots) {
                chartDiv.parentElement.classList.add('with-subplots');
                chartDiv.parentElement.classList.remove('main-chart');
            } else {
                chartDiv.parentElement.classList.remove('with-subplots');
                chartDiv.parentElement.classList.add('main-chart');
            }
        }
        
        // 恢复按钮状态
        restoreButtonStates(chartId);
        
        // 如果有筛选数据，更新图表
        if (state.filteredData) {
            updateChart(chartId);
        }
    });
}

// 恢复按钮状态
function restoreButtonStates(chartId) {
    const state = chartStates[chartId];
    
    // 根据不同的图表类型恢复按钮状态
    switch(chartId) {
        case '512':
            restoreActiveButton('section-512', state.config.monthRange || 'all');
            break;
        case '514':
            restoreActiveButton('section-514', state.config.petType || 'both');
            restoreActiveButton('section-514', state.config.sortOrder || 'original', 1);
            break;
        case '522':
            restoreActiveButton('section-522', state.config.selectedYear || 'both');
            restoreActiveButton('section-522', state.config.selectedRegion || 'all', 1);
            break;
        case '533':
            restoreActiveButton('section-533', state.config.selectedSeason || 'all');
            restoreActiveButton('section-533', state.config.selectedDataType || 'all', 1);
            break;
        case '544':
            restoreActiveButton('section-544', state.config.selectedMonth || 'all');
            restoreActiveButton('section-544', state.config.selectedRegion || 'all', 1);
            break;
    }
}

// 恢复按钮激活状态
function restoreActiveButton(sectionId, activeValue, controlGroupIndex = 0) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const controlGroups = section.querySelectorAll('.control-group');
    if (controlGroups[controlGroupIndex]) {
        const buttons = controlGroups[controlGroupIndex].querySelectorAll('.control-btn');
        buttons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.textContent.includes(activeValue) || btn.onclick.toString().includes(`'${activeValue}'`)) {
                btn.classList.add('active');
            }
        });
    }
}

// ================================
// 状态管理功能
// ================================

function clearChartState(chartId) {
    // 重置单个图表的状态
    chartStates[chartId] = { filteredData: null, colorScheme: 'default', config: {} };
    currentChartData[chartId] = JSON.parse(JSON.stringify(originalChartData[chartId]));
    
    // 重置按钮状态
    restoreButtonStates(chartId);
    
    // 更新图表
    updateChart(chartId);
    
    // 保存状态
    stateManager.saveState();
    showNotification(`图表 ${chartId} 状态已清除`, 'success');
}

function exportAllStates() {
    const stateString = stateManager.exportState();
    const blob = new Blob([stateString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `chart-states-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('状态已导出', 'success');
}

function importAllStates() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            const stateString = event.target.result;
            if (stateManager.importState(stateString)) {
                // 重新创建所有图表以反映导入的状态
                createAllCharts();
                setTimeout(() => {
                    restoreAllStates();
                    showNotification('状态导入成功', 'success');
                }, 500);
            } else {
                showNotification('状态导入失败', 'error');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

function clearAllStates() {
    if (confirm('确定要清除所有图表的状态吗？此操作不可撤销。')) {
        stateManager.clearState();
        
        // 重置所有图表状态
        Object.keys(chartStates).forEach(chartId => {
            chartStates[chartId] = { filteredData: null, colorScheme: 'default', config: {} };
            currentChartData[chartId] = JSON.parse(JSON.stringify(originalChartData[chartId]));
        });
        
        // 重新创建图表
        createAllCharts();
        
        setTimeout(() => {
            // 恢复默认状态
            Object.keys(chartStates).forEach(chartId => {
                const checkbox = document.getElementById('toggleSubplots' + chartId);
                const chartDiv = document.getElementById('chart' + chartId);
                
                if (checkbox && chartDiv) {
                    checkbox.checked = false;
                    chartDiv.parentElement.classList.remove('with-subplots');
                    chartDiv.parentElement.classList.add('main-chart');
                }
            });
            
            showNotification('所有状态已清除', 'success');
        }, 500);
    }
}

function resetAllCharts() {
    if (confirm('确定要重置所有图表到初始状态吗？')) {
        // 重置数据
        Object.keys(currentChartData).forEach(chartId => {
            currentChartData[chartId] = JSON.parse(JSON.stringify(originalChartData[chartId]));
        });
        
        // 重置状态
        Object.keys(chartStates).forEach(chartId => {
            chartStates[chartId] = { filteredData: null, colorScheme: 'default', config: {} };
        });
        
        // 重新创建图表
        createAllCharts();
        
        setTimeout(() => {
            restoreAllStates();
            stateManager.saveState();
            showNotification('所有图表已重置', 'success');
        }, 500);
    }
}

// 添加必要的CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// ================================
// 子图显示控制功能
// ================================

function toggleSubplots(chartId, show) {
    const chartDiv = document.getElementById('chart' + chartId);
    if (!chartDiv) return;

    // 保存配置状态
    chartStates[chartId].config.showSubplots = show;

    // 确保容器样式正确
    chartDiv.style.display = 'flex';
    chartDiv.style.flexDirection = 'column';
    chartDiv.style.alignItems = 'stretch';
    chartDiv.style.justifyContent = 'flex-start';
    chartDiv.style.visibility = 'visible';
    chartDiv.style.opacity = '1';

    // 添加容器CSS类
    if (show) {
        chartDiv.parentElement.classList.remove('main-chart');
        chartDiv.parentElement.classList.add('with-subplots');
    } else {
        chartDiv.parentElement.classList.remove('with-subplots');
        chartDiv.parentElement.classList.add('main-chart');
    }

    // 获取当前图表数据
    const data = currentChartData[chartId];
    
    // 销毁现有图表
    Plotly.purge(chartDiv);
    
    setTimeout(() => {
        if (show) {
            // 显示包含子图的完整版本
            showSubplotVersion(chartId, data);
        } else {
            // 显示仅主图的简化版本
            showMainChartOnly(chartId, data);
        }
        
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize(chartDiv);
            // 保存状态
            stateManager.saveState();
        }, 100);
    }, 50);
}

function showSubplotVersion(chartId, data) {
    // 重新创建包含子图的完整图表
    switch(chartId) {
        case '512':
            createProductSalesChart();
            break;
        case '514':
            createPetChart();
            break;
        case '522':
            createDouyinChart();
            break;
        case '533':
            createWeatherChart();
            break;
        case '544':
            createCarChart();
            break;
    }
}

function showMainChartOnly(chartId, data) {
    // 创建仅包含主图的简化版本
    let traces, layout;
    
    switch(chartId) {
        case '512':
            traces = [{
                x: data.months,
                y: data.productA,
                type: 'scatter',
                mode: 'lines+markers',
                name: '产品A',
                line: { color: 'magenta', dash: 'dash' },
                marker: { color: 'magenta', size: 6 }
            }, {
                x: data.months,
                y: data.productB,
                type: 'scatter',
                mode: 'lines+markers',
                name: '产品B',
                line: { color: 'green', dash: 'dash' },
                marker: { color: 'green', size: 6 }
            }];
            layout = {
                title: '产品A与产品B月度销售额对比',
                height: 400,
                xaxis: { title: '月份' },
                yaxis: { title: '销售额(亿元)', range: [10, 45] }
            };
            break;
            
        case '514':
            traces = [{
                y: data.countries,
                x: data.cats,
                type: 'bar',
                orientation: 'h',
                name: '养猫人群比例',
                marker: { color: '#FFA500' }
            }, {
                y: data.countries,
                x: data.dogs,
                type: 'bar',
                orientation: 'h',
                name: '养狗人群比例',
                marker: { color: '#20B2AA' }
            }];
            layout = {
                title: '部分国家养猫与养狗人群比例',
                height: 400,
                barmode: 'group',
                xaxis: { title: '人群比例(%)' }
            };
            break;
            
        case '522':
            traces = [{
                x: data.regions,
                y: data.growth,
                type: 'bar',
                name: '增长倍数',
                marker: { color: '#20B2AA' },
                width: 0.5
            }];
            layout = {
                title: '抖音2017-2018用户增长倍数',
                height: 400,
                xaxis: { title: '地区' },
                yaxis: { title: '增长倍数' },
                shapes: [{
                    type: 'line',
                    x0: -0.5,
                    y0: 75,
                    x1: 4.5,
                    y1: 75,
                    line: { color: 'gray', dash: 'dash', width: 1 }
                }]
            };
            break;
            
        case '533':
            traces = [{
                x: data.months,
                y: data.evaporation,
                type: 'bar',
                name: '蒸发量',
                marker: { color: 'orange' }
            }, {
                x: data.months,
                y: data.precipitation,
                type: 'bar',
                name: '降水量',
                marker: { color: 'green' }
            }, {
                x: data.months,
                y: data.temperature,
                type: 'scatter',
                mode: 'lines+markers',
                name: '平均气温',
                line: { color: 'magenta' },
                marker: { color: 'magenta', size: 6 },
                yaxis: 'y2'
            }];
            layout = {
                title: '全年气象数据关系',
                height: 400,
                barmode: 'stack',
                xaxis: { title: '月份' },
                yaxis: { title: '水量 (ml)' },
                yaxis2: { 
                    title: '气温(°C)',
                    overlaying: 'y',
                    side: 'right'
                }
            };
            break;
            
        case '544':
            traces = [{
                x: data.months,
                y: data.sales,
                type: 'bar',
                name: '销售额',
                marker: { color: '#3299CC' },
                width: 0.5
            }];
            layout = {
                title: '2018年上半年汽车销售额',
                height: 400,
                xaxis: { title: '月份' },
                yaxis: { title: '销售额(亿元)' }
            };
            break;
    }
    
    Plotly.newPlot('chart' + chartId, traces, layout, {responsive: true});
}

// ================================
// 图表创建函数
// ================================

function createAllCharts() {
    createProductSalesChart();
    createPetChart();
    createDouyinChart();
    createWeatherChart();
    createCarChart();
    
    // 初始化子图状态为隐藏
    setTimeout(() => {
        Object.keys(chartStates).forEach(chartId => {
            const checkbox = document.getElementById('toggleSubplots' + chartId);
            if (checkbox) {
                checkbox.checked = false;
                toggleSubplots(chartId, false);
            }
        });
    }, 100);
}

function createProductSalesChart() {
    const data = currentChartData['512'];
    
    // 创建子图布局，模拟matplotlib的subplot布局
    const trace1 = {
        x: data.months,
        y: data.productA,
        type: 'scatter',
        mode: 'lines+markers',
        name: '产品A',
        line: { color: 'magenta', dash: 'dash' },
        marker: { 
            color: 'magenta',
            size: 8,
            symbol: 'circle'
        },
        text: data.productA.map(val => val.toString()),
        textfont: { size: 10 },
        textposition: 'top center'
    };

    const trace2 = {
        x: data.months,
        y: data.productB,
        type: 'scatter',
        mode: 'lines+markers',
        name: '产品B',
        line: { color: 'green', dash: 'dash' },
        marker: { 
            color: 'green',
            size: 8,
            symbol: 'circle'
        },
        text: data.productB.map(val => val.toString()),
        textfont: { size: 10 },
        textposition: 'top center'
    };

    // 产品A饼图 - 放置在主图下方
    const trace3 = {
        labels: data.months,
        values: data.productA,
        type: 'pie',
        name: '产品A销售额',
        marker: {
            colors: ['#FF9999', '#66B2FF', '#99FF99', '#FFCC99', '#FF99CC', '#CC99FF',
                     '#FFB366', '#66FFB2', '#B2FF66', '#FF66B2', '#66B2FF', '#B266FF']
        },
        textinfo: 'percent',
        textposition: 'outside',
        hoverinfo: 'label+percent+value',
        domain: { x: [0, 0.45], y: [0, 0.35] }
    };

    // 产品B饼图 - 放置在主图下方
    const trace4 = {
        labels: data.months,
        values: data.productB,
        type: 'pie',
        name: '产品B销售额',
        marker: {
            colors: ['#FF9999', '#66B2FF', '#99FF99', '#FFCC99', '#FF99CC', '#CC99FF',
                     '#FFB366', '#66FFB2', '#B2FF66', '#FF66B2', '#66B2FF', '#B266FF']
        },
        textinfo: 'percent',
        textposition: 'outside',
        hoverinfo: 'label+percent+value',
        domain: { x: [0.55, 1], y: [0, 0.35] }
    };

    const layout = {
        title: {
            text: '产品A与产品B的销售额分析',
            font: { size: 16 }
        },
        height: 800,
        showlegend: true,
        grid: { 
            rows: 2, 
            columns: 2,
            pattern: 'independent',
            roworder: 'top to bottom'
        },
        legend: {
            x: 0.5,
            y: 0.85,
            bgcolor: 'rgba(255,255,255,0.9)',
            bordercolor: 'black',
            borderwidth: 1
        },
        // 主图 (顶部，跨越两列)
        xaxis: {
            title: '月份',
            range: [-0.5, 11.5],
            showgrid: false,
            domain: [0, 1],
            anchor: 'y'
        },
        yaxis: {
            title: '销售额(亿元)',
            range: [10, 45],
            showgrid: false,
            domain: [0.5, 1],
            anchor: 'x'
        },
        // 子图1 (左下)
        xaxis2: {
            visible: false,
            domain: [0, 0.45],
            anchor: 'y2'
        },
        yaxis2: {
            visible: false,
            domain: [0, 0.35],
            anchor: 'x2'
        },
        // 子图2 (右下)
        xaxis3: {
            visible: false,
            domain: [0.55, 1],
            anchor: 'y3'
        },
        yaxis3: {
            visible: false,
            domain: [0, 0.35],
            anchor: 'x3'
        },
        annotations: [
            {
                x: 0.225,
                y: 0.25,
                text: '产品A的销售额',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.775,
                y: 0.25,
                text: '产品B的销售额',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            }
        ],
        margin: { t: 60, r: 50, b: 50, l: 60 }
    };

    // 为子图分配正确的坐标轴
    trace3.xaxis = 'x2';
    trace3.yaxis = 'y2';
    trace4.xaxis = 'x3';
    trace4.yaxis = 'y3';

    Plotly.newPlot('chart512', [trace1, trace2, trace3, trace4], layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize('chart512');
        }, 200);
    });
}

function createPetChart() {
    const data = currentChartData['514'];
    
    // 养猫人群比例柱状图
    const trace1 = {
        y: data.countries,
        x: data.cats,
        type: 'bar',
        orientation: 'h',
        name: '养猫人群比例',
        marker: { color: '#FFA500' },
        text: data.cats.map(val => val.toString()),
        textfont: { size: 10 },
        textposition: 'outside',
        hoverinfo: 'x+text'
    };

    // 养狗人群比例柱状图
    const trace2 = {
        y: data.countries,
        x: data.dogs,
        type: 'bar',
        orientation: 'h',
        name: '养狗人群比例',
        marker: { color: '#20B2AA' },
        text: data.dogs.map(val => val.toString()),
        textfont: { size: 10 },
        textposition: 'outside',
        hoverinfo: 'x+text'
    };

    const layout = {
        title: '部分国家养猫与养狗人群比例',
        height: 800,
        showlegend: false,
        grid: { 
            rows: 2, 
            columns: 1,
            pattern: 'independent'
        },
        annotations: [
            {
                x: 0.5,
                y: 0.95,
                text: '部分国家养猫人群的比例',
                font: { size: 14 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.5,
                y: 0.45,
                text: '部分国家养狗人群的比例',
                font: { size: 14 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            }
        ],
        xaxis: {
            title: '人群比例(%)',
            range: [0, Math.max(...data.cats) + 10],
            showgrid: false,
            domain: [0, 1],
            anchor: 'y'
        },
        yaxis: {
            showgrid: false,
            domain: [0.5, 1],
            anchor: 'x'
        },
        xaxis2: {
            title: '人群比例(%)',
            range: [0, Math.max(...data.dogs) + 10],
            showgrid: false,
            domain: [0, 1],
            anchor: 'y2'
        },
        yaxis2: {
            showgrid: false,
            domain: [0, 0.45],
            anchor: 'x2'
        },
        margin: { t: 80, r: 50, b: 50, l: 80 }
    };

    // 创建两个垂直排列的子图
    const subplotData = [
        Object.assign({}, trace1, { xaxis: 'x', yaxis: 'y' }),
        Object.assign({}, trace2, { xaxis: 'x2', yaxis: 'y2' })
    ];

    Plotly.newPlot('chart514', subplotData, layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize('chart514');
        }, 200);
    });
}

function createDouyinChart() {
    const data = currentChartData['522'];
    
    // 增长倍数柱状图
    const trace1 = {
        x: data.regions,
        y: data.growth,
        type: 'bar',
        name: '增长倍数',
        marker: { color: '#20B2AA' },
        text: data.growth.map(val => val.toString()),
        textfont: { size: 10 },
        textposition: 'outside',
        width: 0.5
    };

    // 2017年饼图 - 放在主图下方
    const trace2 = {
        labels: data.regions,
        values: data.distribution2017,
        type: 'pie',
        name: '2017年用户地区分布',
        marker: {
            colors: ['#2F4F4F', '#FF0000', '#A9A9A9', '#FFD700', '#B0C4DE']
        },
        textinfo: 'percent',
        textposition: 'outside',
        hoverinfo: 'label+percent+value',
        domain: { x: [0, 0.45], y: [0, 0.25] }
    };

    // 2018年饼图 - 放在主图下方
    const trace3 = {
        labels: data.regions,
        values: data.distribution2018,
        type: 'pie',
        name: '2018年用户地区分布',
        marker: {
            colors: ['#2F4F4F', '#FF0000', '#A9A9A9', '#FFD700', '#B0C4DE']
        },
        textinfo: 'percent',
        textposition: 'outside',
        hoverinfo: 'label+percent+value',
        domain: { x: [0.55, 1], y: [0, 0.25] }
    };

    const layout = {
        title: '抖音2017年与2018年用户分析',
        height: 800,
        showlegend: false,
        grid: { 
            rows: 3, 
            columns: 2,
            pattern: 'independent'
        },
        annotations: [
            {
                x: 0.5,
                y: 0.9,
                text: '抖音2018vs2017人群增长倍数',
                font: { size: 14 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.25,
                y: 0.2,
                text: '2017年抖音用户地区分布的比例',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.75,
                y: 0.2,
                text: '2018年抖音用户地区分布的比例',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            }
        ],
        // 主柱状图
        xaxis: {
            domain: [0, 1],
            anchor: 'y'
        },
        yaxis: {
            title: '增长倍数',
            range: [0, Math.max(...data.growth) + 20],
            domain: [0.4, 1],
            anchor: 'x'
        },
        xaxis2: {
            visible: false,
            domain: [0, 0.45],
            anchor: 'y2'
        },
        yaxis2: {
            visible: false,
            domain: [0, 0.35],
            anchor: 'x2'
        },
        xaxis3: {
            visible: false,
            domain: [0.55, 1],
            anchor: 'y3'
        },
        yaxis3: {
            visible: false,
            domain: [0, 0.35],
            anchor: 'x3'
        },
        margin: { t: 50, r: 50, b: 50, l: 80 },
        shapes: [
            {
                type: 'line',
                x0: -0.5,
                y0: 75,
                x1: 4.5,
                y1: 75,
                line: {
                    color: 'gray',
                    dash: 'dash',
                    width: 1
                },
                xref: 'x',
                yref: 'y'
            }
        ]
    };

    // 创建三个子图
    const subplotData = [
        Object.assign({}, trace1, { xaxis: 'x', yaxis: 'y' }),
        Object.assign({}, trace2, { xaxis: 'x2', yaxis: 'y2' }),
        Object.assign({}, trace3, { xaxis: 'x3', yaxis: 'y3' })
    ];

    Plotly.newPlot('chart522', subplotData, layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize('chart522');
        }, 200);
    });
}

function createWeatherChart() {
    const data = currentChartData['533'];
    
    // 蒸发量柱状图（底部）
    const trace1 = {
        x: data.months,
        y: data.evaporation,
        type: 'bar',
        name: '蒸发量',
        marker: { color: 'orange' },
        hoverinfo: 'x+y'
    };

    // 降水量柱状图（堆叠在蒸发量上方）
    const trace2 = {
        x: data.months,
        y: data.precipitation,
        type: 'bar',
        name: '降水量',
        marker: { color: 'green' },
        hoverinfo: 'x+y'
    };

    // 温度线图（右侧Y轴）
    const trace3 = {
        x: data.months,
        y: data.temperature,
        type: 'scatter',
        mode: 'lines+markers',
        name: '平均气温',
        line: { 
            color: 'magenta',
            width: 2
        },
        marker: {
            color: 'magenta',
            size: 6,
            symbol: 'circle'
        },
        yaxis: 'y2',
        hoverinfo: 'x+y'
    };

    const layout = {
        title: '平均气温与降水量、蒸发量的关系',
        height: 500,
        showlegend: true,
        legend: {
            x: 0.5,
            y: 0.95,
            bgcolor: 'rgba(255,255,255,0.8)',
            bordercolor: 'black',
            borderwidth: 1
        },
        barmode: 'stack',
        xaxis: {
            title: '月份',
            showgrid: false
        },
        yaxis: {
            title: '水量 (ml)',
            showgrid: false
        },
        yaxis2: {
            title: '气温(°C)',
            overlaying: 'y',
            side: 'right',
            showgrid: false
        },
        margin: { t: 50, r: 80, b: 50, l: 80 }
    };

    Plotly.newPlot('chart533', [trace1, trace2, trace3], layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize('chart533');
        }, 200);
    });
}

function createCarChart() {
    const data = currentChartData['544'];
    
    // 月度销售额柱状图
    const trace1 = {
        x: data.months,
        y: data.sales,
        type: 'bar',
        name: '销售额',
        marker: { color: '#3299CC' },
        width: 0.5,
        hoverinfo: 'x+y'
    };

    // 城市销量线图
    const trace2 = {
        x: data.cities,
        y: data.citySales,
        type: 'scatter',
        mode: 'lines+markers',
        name: '销量',
        line: { 
            color: 'magenta',
            dash: 'dash',
            width: 2
        },
        marker: {
            color: 'magenta',
            size: 8,
            symbol: 'circle'
        },
        hoverinfo: 'x+y'
    };

    // 城市销量堆叠面积图
    const trace3 = {
        x: data.cities,
        y: data.citySales,
        type: 'scatter',
        mode: 'none',
        fill: 'tozeroy',
        name: '堆叠销量',
        fillcolor: '#9999FF',
        hoverinfo: 'x+y'
    };

    const layout = {
        title: '2018年上半年某品牌汽车销售情况',
        height: 800,
        showlegend: false,
        grid: { 
            rows: 3, 
            columns: 1,
            pattern: 'independent'
        },
        annotations: [
            {
                x: 0.5,
                y: 0.95,
                text: '2018年上半年某品牌汽车的销售额',
                font: { size: 14 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.5,
                y: 0.6,
                text: '分公司某品牌汽车的销量',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            },
            {
                x: 0.5,
                y: 0.25,
                text: '分公司某品牌汽车销量堆叠图',
                font: { size: 12 },
                showarrow: false,
                xref: 'paper',
                yref: 'paper'
            }
        ],
        // 销售额柱状图
        xaxis: {
            title: '月份',
            domain: [0, 1],
            showgrid: false,
            anchor: 'y'
        },
        yaxis: {
            title: '销售额(亿元)',
            domain: [0.65, 1],
            showgrid: false,
            anchor: 'x'
        },
        // 城市销量线图
        xaxis2: {
            title: '城市',
            showgrid: false,
            domain: [0, 1],
            anchor: 'y2'
        },
        yaxis2: {
            title: '销量(辆)',
            domain: [0.3, 0.6],
            showgrid: false,
            anchor: 'x2'
        },
        // 城市销量堆叠图
        xaxis3: {
            title: '城市',
            showgrid: false,
            domain: [0, 1],
            anchor: 'y3'
        },
        yaxis3: {
            title: '销量(辆)',
            domain: [0, 0.25],
            showgrid: false,
            anchor: 'x3'
        },
        margin: { t: 50, r: 50, b: 80, l: 80 }
    };

    // 创建三个子图
    const subplotData = [
        Object.assign({}, trace1, { xaxis: 'x', yaxis: 'y' }),
        Object.assign({}, trace2, { xaxis: 'x2', yaxis: 'y2' }),
        Object.assign({}, trace3, { xaxis: 'x3', yaxis: 'y3' })
    ];

    Plotly.newPlot('chart544', subplotData, layout, {
        responsive: true,
        modeBarButtonsToRemove: ['toImage'],
        displayModeBar: true
    }).then(function() {
        // 确保图表正确渲染
        setTimeout(() => {
            Plotly.Plots.resize('chart544');
        }, 200);
    });
}