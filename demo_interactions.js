// ================================
// 交互功能演示脚本
// ================================

// 模拟Plotly.js的图表创建函数（用于演示）
function createDemoCharts() {
    // 5.1.2 产品销售图表
    Plotly.newPlot('chart512', [{
        x: currentChartData['512'].months,
        y: currentChartData['512'].productA,
        type: 'bar',
        name: '产品A',
        marker: { color: '#FF6B6B' }
    }, {
        x: currentChartData['512'].months,
        y: currentChartData['512'].productB,
        type: 'bar',
        name: '产品B',
        marker: { color: '#4ECDC4' }
    }], {
        title: '产品A与产品B月度销售额对比',
        barmode: 'group',
        height: 400
    });

    // 5.1.4 宠物人群图表
    Plotly.newPlot('chart514', [{
        y: currentChartData['514'].countries,
        x: currentChartData['514'].cats,
        type: 'bar',
        orientation: 'h',
        name: '养猫人群比例',
        marker: { color: '#FFA500' }
    }, {
        y: currentChartData['514'].countries,
        x: currentChartData['514'].dogs,
        type: 'bar',
        orientation: 'h',
        name: '养狗人群比例',
        marker: { color: '#20B2AA' }
    }], {
        title: '部分国家养猫与养狗人群比例',
        barmode: 'group',
        height: 400
    });

    // 5.2.2 抖音用户图表
    Plotly.newPlot('chart522', [{
        x: currentChartData['522'].regions,
        y: currentChartData['522'].growth,
        type: 'bar',
        name: '增长倍数',
        marker: { color: '#20B2AA' }
    }], {
        title: '抖音2017-2018用户增长倍数',
        height: 400
    });

    // 5.3.3 气象数据图表
    Plotly.newPlot('chart533', [{
        x: currentChartData['533'].months,
        y: currentChartData['533'].temperature,
        type: 'scatter',
        mode: 'lines+markers',
        name: '平均气温',
        line: { color: '#e74c3c' },
        yaxis: 'y2'
    }, {
        x: currentChartData['533'].months,
        y: currentChartData['533'].precipitation,
        type: 'bar',
        name: '降水量',
        marker: { color: '#3498db' }
    }, {
        x: currentChartData['533'].months,
        y: currentChartData['533'].evaporation,
        type: 'bar',
        name: '蒸发量',
        marker: { color: '#f39c12' }
    }], {
        title: '全年气象数据变化',
        yaxis: { title: '水量 (ml)' },
        yaxis2: { 
            title: '温度 (°C)',
            overlaying: 'y',
            side: 'right'
        },
        height: 400,
        barmode: 'stack'
    });

    // 5.4.4 汽车销售图表
    Plotly.newPlot('chart544', [{
        x: currentChartData['544'].months,
        y: currentChartData['544'].sales,
        type: 'bar',
        name: '销售额',
        marker: { color: '#3299CC' }
    }], {
        title: '2018年上半年汽车销售额',
        height: 400
    });
}

// 更新updateChart函数以实际渲染图表
function updateChart(chartId) {
    const data = chartStates[chartId].filteredData || currentChartData[chartId];
    const colorSettings = chartStates[chartId].colorSettings || {};
    const config = chartStates[chartId].config || {};

    console.log(`更新图表 ${chartId}:`, {
        data: data,
        colors: colorSettings,
        config: config
    });

    // 根据不同的图表ID更新对应的图表
    switch(chartId) {
        case '512':
            updateProductSalesChart(data, colorSettings, config);
            break;
        case '514':
            updatePetChart(data, colorSettings, config);
            break;
        case '522':
            updateDouyinChart(data, colorSettings, config);
            break;
        case '533':
            updateWeatherChart(data, colorSettings, config);
            break;
        case '544':
            updateCarChart(data, colorSettings, config);
            break;
    }
}

function updateProductSalesChart(data, colors, config) {
    const traces = [{
        x: data.months,
        y: data.productA,
        type: 'bar',
        name: '产品A',
        marker: { color: colors.productA || '#FF6B6B' }
    }, {
        x: data.months,
        y: data.productB,
        type: 'bar',
        name: '产品B',
        marker: { color: colors.productB || '#4ECDC4' }
    }];

    const layout = {
        title: '产品A与产品B月度销售额对比',
        barmode: 'group',
        height: 400,
        showgrid: config.showGrid !== false
    };

    Plotly.react('chart512', traces, layout);
}

function updatePetChart(data, colors, config) {
    let traces = [];
    
    if (data.showCats !== false) {
        traces.push({
            y: data.countries,
            x: data.cats,
            type: 'bar',
            orientation: 'h',
            name: '养猫人群比例',
            marker: { color: colors.cats || '#FFA500' }
        });
    }
    
    if (data.showDogs !== false) {
        traces.push({
            y: data.countries,
            x: data.dogs,
            type: 'bar',
            orientation: 'h',
            name: '养狗人群比例',
            marker: { color: colors.dogs || '#20B2AA' }
        });
    }

    const layout = {
        title: '部分国家养猫与养狗人群比例',
        barmode: 'group',
        height: 400,
        showgrid: config.showGrid !== false
    };

    Plotly.react('chart514', traces, layout);
}

function updateDouyinChart(data, colors, config) {
    const traces = [{
        x: data.regions,
        y: data.growth,
        type: 'bar',
        name: '增长倍数',
        marker: { color: colors.growth || '#20B2AA' }
    }];

    const layout = {
        title: '抖音2017-2018用户增长倍数',
        height: 400,
        showgrid: config.showGrid !== false
    };

    Plotly.react('chart522', traces, layout);
}

function updateWeatherChart(data, colors, config) {
    const traces = [{
        x: data.months,
        y: data.temperature,
        type: 'scatter',
        mode: 'lines+markers',
        name: '平均气温',
        line: { color: colors.temperature || '#e74c3c' },
        yaxis: 'y2'
    }, {
        x: data.months,
        y: data.precipitation,
        type: 'bar',
        name: '降水量',
        marker: { color: colors.precipitation || '#3498db' }
    }, {
        x: data.months,
        y: data.evaporation,
        type: 'bar',
        name: '蒸发量',
        marker: { color: colors.evaporation || '#f39c12' }
    }];

    const layout = {
        title: '全年气象数据变化',
        yaxis: { title: '水量 (ml)' },
        yaxis2: { 
            title: '温度 (°C)',
            overlaying: 'y',
            side: 'right'
        },
        height: 400,
        barmode: 'stack',
        showgrid: config.showGrid !== false
    };

    Plotly.react('chart533', traces, layout);
}

function updateCarChart(data, colors, config) {
    const traces = [{
        x: data.months,
        y: data.sales,
        type: 'bar',
        name: '销售额',
        marker: { color: colors.sales || '#3299CC' }
    }];

    const layout = {
        title: '2018年上半年汽车销售额',
        height: 400,
        showgrid: config.showGrid !== false
    };

    Plotly.react('chart544', traces, layout);
}

// 扩展其他交互功能
function toggleSortOrder(order, chartId) {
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
    
    updateChart(chartId);
}

function togglePetType(type, chartId) {
    // 实现宠物类型筛选逻辑
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const data = currentChartData[chartId];
    if (type === 'both') {
        chartStates[chartId].filteredData = null;
    } else if (type === 'cats') {
        chartStates[chartId].filteredData = { showCats: true, showDogs: false };
    } else {
        chartStates[chartId].filteredData = { showCats: false, showDogs: true };
    }

    updateChart(chartId);
}

function toggleRegion(region, chartId) {
    // 实现地区筛选逻辑
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 这里可以添加具体的地区筛选逻辑
    updateChart(chartId);
}

function toggleViewMode(mode, chartId) {
    // 实现视图模式切换逻辑
    const buttons = event.target.parentElement.querySelectorAll('.control-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // 这里可以添加具体的视图模式切换逻辑
    updateChart(chartId);
}

// 页面加载时初始化图表
document.addEventListener('DOMContentLoaded', function() {
    // 检查Plotly是否已加载
    if (typeof Plotly !== 'undefined') {
        createDemoCharts();
    } else {
        console.warn('Plotly.js 未加载，请确保脚本正确引用');
    }
});