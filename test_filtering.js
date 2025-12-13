// 测试筛选功能
function testFiltering() {
    console.log('=== 测试数据筛选功能 ===');
    
    // 测试1: 月份筛选 (5.1.2)
    console.log('测试月份筛选...');
    toggleMonthRange('q1', '512');
    setTimeout(() => {
        const filtered = chartStates['512'].filteredData;
        console.log('Q1筛选结果:', filtered ? filtered.months : '无筛选数据');
        
        // 测试2: 重置为全年
        toggleMonthRange('all', '512');
        setTimeout(() => {
            console.log('重置全年:', chartStates['512'].filteredData === null ? '成功' : '失败');
            
            // 测试3: 宠物类型筛选 (5.1.4)
            console.log('测试宠物类型筛选...');
            togglePetType('cats', '514');
            setTimeout(() => {
                const petFiltered = chartStates['514'].filteredData;
                console.log('猫咪筛选结果:', petFiltered ? '有筛选数据' : '无筛选数据');
                
                // 测试4: 季节筛选 (5.3.3)
                console.log('测试季节筛选...');
                toggleSeason('summer', '533');
                setTimeout(() => {
                    const seasonFiltered = chartStates['533'].filteredData;
                    console.log('夏季筛选结果:', seasonFiltered ? seasonFiltered.months : '无筛选数据');
                    
                    console.log('=== 筛选功能测试完成 ===');
                }, 1000);
            }, 1000);
        }, 1000);
    }, 1000);
}

// 在页面加载后运行测试
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(testFiltering, 3000);
});