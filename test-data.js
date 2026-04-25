/**
 * 洛克王国精灵百科 - 数据准确性测试脚本
 * 功能：验证精灵数据的完整性和准确性
 */

const fs = require('fs');
const path = require('path');

// 加载数据
const data1Path = path.join(__dirname, 'data', 'pokemon.json');
const data2Path = path.join(__dirname, 'data', 'pokemon_extra.json');

const pokemonData1 = JSON.parse(fs.readFileSync(data1Path, 'utf8'));
const pokemonData2 = JSON.parse(fs.readFileSync(data2Path, 'utf8'));
const allPokemon = [...pokemonData1, ...pokemonData2];

// 测试结果
const testResults = {
    total: allPokemon.length,
    passed: 0,
    failed: 0,
    errors: [],
    warnings: []
};

// 验证规则
const validationRules = {
    // 必填字段
    requiredFields: ['id', 'name', 'no', 'attributes', 'raceValues', 'tier', 'feature', 'featureDesc'],
    
    // 种族值字段
    raceValueFields: ['hp', 'attack', 'spAttack', 'defense', 'spDefense', 'speed'],
    
    // 有效的属性列表
    validAttributes: ['火', '水', '草', '电', '光', '暗', '恶', '幽', '地', '翼', '冰', '虫', '毒', '武', '龙', '岩', '普通', '萌', '幻', '机械'],
    
    // 有效的等级
    validTiers: ['T0', 'T1', 'T2', 'T3', 'T4'],
    
    // 种族值范围
    raceValueRange: {
        hp: { min: 50, max: 200 },
        attack: { min: 30, max: 180 },
        spAttack: { min: 30, max: 180 },
        defense: { min: 30, max: 180 },
        spDefense: { min: 30, max: 180 },
        speed: { min: 30, max: 180 }
    }
};

// 测试函数
function testPokemon(pokemon, index) {
    const errors = [];
    const warnings = [];
    
    // 1. 检查必填字段
    for (const field of validationRules.requiredFields) {
        if (!pokemon[field]) {
            errors.push(`缺少必填字段: ${field}`);
        }
    }
    
    // 2. 检查属性有效性
    if (pokemon.attributes) {
        for (const attr of pokemon.attributes) {
            if (!validationRules.validAttributes.includes(attr)) {
                errors.push(`属性值无效: "${attr}"`);
            }
        }
    }
    
    // 3. 检查等级有效性
    if (pokemon.tier && !validationRules.validTiers.includes(pokemon.tier)) {
        errors.push(`等级值无效: "${pokemon.tier}"`);
    }
    
    // 4. 检查种族值范围
    if (pokemon.raceValues) {
        for (const [key, value] of Object.entries(pokemon.raceValues)) {
            if (key === 'total') continue;
            
            if (validationRules.raceValueFields.includes(key)) {
                const range = validationRules.raceValueRange[key];
                if (range && (value < range.min || value > range.max)) {
                    warnings.push(`种族值 ${key}: ${value} 超出正常范围 (${range.min}-${range.max})`);
                }
            }
        }
        
        // 检查种族值总和
        if (pokemon.raceValues.total) {
            const calculatedTotal = validationRules.raceValueFields.reduce((sum, key) => sum + (pokemon.raceValues[key] || 0), 0);
            if (calculatedTotal !== pokemon.raceValues.total) {
                warnings.push(`种族值总和不匹配: 记录值=${pokemon.raceValues.total}, 计算值=${calculatedTotal}`);
            }
        }
    }
    
    // 5. 检查数据结构
    if (pokemon.evolution) {
        if (!pokemon.evolution.stages || !pokemon.evolution.method) {
            warnings.push('进化信息不完整');
        }
    }
    
    if (pokemon.pveBuild) {
        if (!pokemon.pveBuild.personality || !pokemon.pveBuild.skills || !Array.isArray(pokemon.pveBuild.skills)) {
            warnings.push('PvE配置信息不完整');
        }
    }
    
    if (pokemon.pvpBuild) {
        if (!pokemon.pvpBuild.personality || !pokemon.pvpBuild.skills || !Array.isArray(pokemon.pvpBuild.skills)) {
            warnings.push('PvP配置信息不完整');
        }
    }
    
    return { errors, warnings };
}

// 运行测试
console.log('=' .repeat(60));
console.log('🔍 洛克王国精灵百科 - 数据准确性测试');
console.log('=' .repeat(60));
console.log(`\n📊 测试精灵总数: ${testResults.total}\n`);

for (let i = 0; i < allPokemon.length; i++) {
    const pokemon = allPokemon[i];
    const result = testPokemon(pokemon, i);
    
    if (result.errors.length > 0) {
        testResults.failed++;
        testResults.errors.push({
            pokemon: pokemon.name,
            no: pokemon.no,
            errors: result.errors
        });
        console.log(`❌ ${pokemon.name} (${pokemon.no}) - ${result.errors.length} 个错误`);
        result.errors.forEach(e => console.log(`   - ${e}`));
    } else if (result.warnings.length > 0) {
        testResults.warnings.push({
            pokemon: pokemon.name,
            no: pokemon.no,
            warnings: result.warnings
        });
        console.log(`⚠️  ${pokemon.name} (${pokemon.no}) - ${result.warnings.length} 个警告`);
    } else {
        testResults.passed++;
        console.log(`✅ ${pokemon.name} (${pokemon.no})`);
    }
}

console.log('\n' + '='.repeat(60));
console.log('📋 测试报告总结');
console.log('='.repeat(60));
console.log(`✅ 通过: ${testResults.passed}`);
console.log(`❌ 失败: ${testResults.failed}`);
console.log(`⚠️  警告: ${testResults.warnings.length}`);

if (testResults.failed > 0) {
    console.log('\n❌ 错误详情:');
    testResults.errors.forEach(err => {
        console.log(`\n  ${err.pokemon} (${err.no}):`);
        err.errors.forEach(e => console.log(`    - ${e}`));
    });
}

if (testResults.warnings.length > 0) {
    console.log('\n⚠️  警告详情:');
    testResults.warnings.forEach(warn => {
        console.log(`\n  ${warn.pokemon} (${warn.no}):`);
        warn.warnings.forEach(w => console.log(`    - ${w}`));
    });
}

// 保存测试报告
const report = {
    timestamp: new Date().toISOString(),
    summary: {
        total: testResults.total,
        passed: testResults.passed,
        failed: testResults.failed,
        warnings: testResults.warnings.length
    },
    errors: testResults.errors,
    warnings: testResults.warnings
};

fs.writeFileSync(
    path.join(__dirname, 'test-report.json'),
    JSON.stringify(report, null, 2),
    'utf8'
);

console.log('\n📄 测试报告已保存至: test-report.json');
console.log('='.repeat(60));

// 退出码
process.exit(testResults.failed > 0 ? 1 : 0);
