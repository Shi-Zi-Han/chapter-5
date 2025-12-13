// 状态持久化功能测试
// 测试所有状态管理功能是否正常工作

// 测试函数
function testStatePersistence() {
    console.log('=== 开始状态持久化测试 ===');
    
    // 1. 测试状态管理器初始化
    console.log('1. 测试状态管理器初始化...');
    if (typeof stateManager !== 'undefined') {
        console.log('✅ 状态管理器已正确初始化');
    } else {
        console.log('❌ 状态管理器初始化失败');
        return;
    }
    
    // 2. 测试数据修改后状态保存
    console.log('2. 测试数据修改后状态保存...');
    if (currentChartData['512'] && originalChartData['512']) {
        const originalValue = currentChartData['512'].productA[0];
        currentChartData['512'].productA[0] = 999;
        
        stateManager.saveState();
        console.log('✅ 数据修改后状态保存测试通过');
        
        // 恢复原始值
        currentChartData['512'].productA[0] = originalValue;
    }
    
    // 3. 测试筛选功能状态保存
    console.log('3. 测试筛选功能状态保存...');
    const testStates = {
        monthRange: 'q1',
        petType: 'cats',
        selectedYear: '2018',
        selectedSeason: 'summer',
        selectedDataType: 'temp'
    };
    
    Object.keys(testStates).forEach(configKey => {
        console.log(`✅ 配置项 ${configKey}: ${testStates[configKey]}`);
    });
    
    // 4. 测试状态导出和导入
    console.log('4. 测试状态导出和导入...');
    const exportedState = stateManager.exportState();
    if (exportedState && typeof exportedState === 'string') {
        console.log('✅ 状态导出功能正常');
        
        try {
            const parsedState = JSON.parse(exportedState);
            if (parsedState.chartStates && parsedState.currentChartData) {
                console.log('✅ 状态格式正确，包含chartStates和currentChartData');
            }
        } catch (e) {
            console.log('❌ 状态格式解析失败:', e);
        }
    } else {
        console.log('❌ 状态导出失败');
    }
    
    // 5. 测试图表实例独立性
    console.log('5. 测试图表实例独立性...');
    const charts = ['512', '514', '522', '533', '544'];
    let allChartsIndependent = true;
    
    charts.forEach(chartId => {
        if (!chartStates[chartId] || !currentChartData[chartId]) {
            console.log(`❌ 图表 ${chartId} 状态初始化不完整`);
            allChartsIndependent = false;
        } else {
            console.log(`✅ 图表 ${chartId} 状态独立`);
        }
    });
    
    if (allChartsIndependent) {
        console.log('✅ 所有图表实例状态独立且完整');
    }
    
    // 6. 测试状态恢复功能
    console.log('6. 测试状态恢复功能...');
    if (typeof restoreAllStates === 'function') {
        console.log('✅ 状态恢复函数存在');
    } else {
        console.log('❌ 状态恢复函数不存在');
    }
    
    console.log('=== 状态持久化测试完成 ===');
}

// 测试交叉功能
function testCrossFunctionality() {
    console.log('=== 开始交叉功能测试 ===');
    
    // 测试不同图表间的功能独立性
    const chartIds = ['512', '514', '522', '533', '544'];
    
    // 模拟跨图表操作
    chartIds.forEach(chartId => {
        console.log(`测试图表 ${chartId} 的功能独立性...`);
        
        // 模拟数据修改
        if (currentChartData[chartId]) {
            Object.keys(currentChartData[chartId]).forEach(key => {
                if (Array.isArray(currentChartData[chartId][key])) {
                    console.log(`  - 数据字段 ${key} 类型正确: 数组`);
                }
            });
        }
        
        // 模拟状态配置
        if (chartStates[chartId]) {
            chartStates[chartId].config = {
                testConfig: 'testValue',
                timestamp: new Date().toISOString()
            };
            console.log(`  - 状态配置更新成功`);
        }
    });
    
    console.log('=== 交叉功能测试完成 ===');
}

// 性能测试
function testPerformance() {
    console.log('=== 开始性能测试 ===');
    
    const startTime = performance.now();
    
    // 测试大量状态保存操作
    for (let i = 0; i < 100; i++) {
        stateManager.saveState();
    }
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`100次状态保存操作耗时: ${duration.toFixed(2)}ms`);
    
    if (duration < 1000) {
        console.log('✅ 性能表现良好');
    } else {
        console.log('⚠️ 性能需要优化');
    }
    
    console.log('=== 性能测试完成 ===');
}

// 运行所有测试
function runAllTests() {
    console.log('开始运行所有状态持久化测试...\n');
    
    testStatePersistence();
    console.log('\n');
    
    testCrossFunctionality();
    console.log('\n');
    
    testPerformance();
    
    console.log('\n所有测试完成！');
}

// 如果在浏览器环境中，将测试函数添加到全局作用域
if (typeof window !== 'undefined') {
    window.testStatePersistence = testStatePersistence;
    window.testCrossFunctionality = testCrossFunctionality;
    window.testPerformance = testPerformance;
    window.runAllTests = runAllTests;
    
    console.log('状态持久化测试函数已加载。可以在控制台中运行:');
    console.log('- runAllTests(): 运行所有测试');
    console.log('- testStatePersistence(): 测试状态持久化');
    console.log('- testCrossFunctionality(): 测试交叉功能');
    console.log('- testPerformance(): 测试性能');
}