/**
 * 矩形截面受弯构件配筋计算
 */
function calculate(params) {
    // 获取参数
    const {
        bendingMoment,
        sectionWidth,
        sectionHeight,
        concreteGradeIndex,
        tensileSteelIndex,
        tensileDiameterIndex,
        compressiveSteelIndex,
        compressiveDiameterIndex,
        tensileCoverIndex,
        safetyLevelIndex
    } = params;

    // 验证输入值
    if (bendingMoment <= 0 || sectionWidth <= 0 || sectionHeight <= 0) {
        throw new Error('请输入有效的参数值，不能为0或负数');
    }

    // 材料参数
    const concreteStrength = [11.5, 13.8, 16.1, 18.4, 20.5, 22.4, 24.4, 26.5]; // C25-C60
    const steelStrength = [250, 330]; // 钢筋强度设计值
    const diameters = [10, 12, 14, 16, 18, 20, 22, 25, 28, 30]; // 钢筋直径
    const covers = [30, 35, 40, 50, 60, 70]; // 保护层厚度
    const safetyFactors = [1.1, 1.0, 0.9]; // 安全等级系数

    // 获取参数值
    const fc = concreteStrength[concreteGradeIndex];
    const fy = steelStrength[tensileSteelIndex];
    const fyPrime = steelStrength[compressiveSteelIndex];
    const d = diameters[tensileDiameterIndex];
    const dPrime = diameters[compressiveDiameterIndex];
    const a = covers[tensileCoverIndex] + d / 2;
    const aPrime = covers[tensileCoverIndex] + dPrime / 2; // 受压钢筋保护层厚度取与受拉一侧相同
    const h0 = sectionHeight - a;
    const b = sectionWidth;
    const M = bendingMoment * 1000000; // 转换为N·mm
    const gamma0 = safetyFactors[safetyLevelIndex];
    const Mj = gamma0 * M;

    // 计算界限相对受压区高度
    let xiB;
    switch (tensileSteelIndex) {
        case 0: // HPB300
            xiB = concreteGradeIndex >= 7 ? 0.56 : 0.58;
            break;
        case 1: // HRB400系列
            xiB = concreteGradeIndex >= 7 ? 0.51 : 0.53;
            break;
        default:
            xiB = 0.53;
    }

    // 单筋截面所能承受的最大弯矩
    const MuMax = 1.0 * fc * b * xiB * h0 * (h0 - 0.5 * xiB * h0);

    let As = 0, AsPrime = 0, xi = 0, steelCount = 0, steelPrimeCount = 0;

    // 单筋/双筋截面判断
    if (Mj <= MuMax) {
        // 单筋截面
        const alphaS = Mj / (1.0 * fc * b * h0 * h0);
        xi = 1 - Math.sqrt(1 - 2 * alphaS);
        xi = Math.max(0.2, Math.min(xi, xiB)); // 限制相对受压区高度

        As = (1.0 * fc * b * xi * h0) / fy;
        const steelArea = Math.PI * d * d / 4;
        steelCount = steelArea > 0 ? Math.ceil(As / steelArea) : 0;
        steelPrimeCount = 0;
    } else {
        // 双筋截面
        AsPrime = (Mj - MuMax) / (fyPrime * (h0 - aPrime));
        AsPrime = Math.max(AsPrime, 0);
        As = (1.0 * fc * b * xiB * h0) / fy + (fyPrime / fy) * AsPrime;
        xi = xiB;

        const steelArea = Math.PI * d * d / 4;
        const steelPrimeArea = Math.PI * dPrime * dPrime / 4;
        steelCount = steelArea > 0 ? Math.ceil(As / steelArea) : 0;
        steelPrimeCount = steelPrimeArea > 0 ? Math.ceil(AsPrime / steelPrimeArea) : 0;
    }

    // 单位转换为cm²
    return {
        x: xi * h0,
        calcTensileArea: As / 100,
        calcCompressiveArea: AsPrime / 100,
        tensileSteelArea: (steelCount * Math.PI * d * d / 4) / 100,
        compressiveSteelArea: (steelPrimeCount * Math.PI * dPrime * dPrime / 4) / 100,
        tensileSteelCount: `${steelCount}根 ${d}mm`,  // 修正为"根"字
        compressiveSteelCount: steelPrimeCount > 0 ? `${steelPrimeCount}根 ${dPrime}mm` : '0'  // 修正为"根"字
    };
}

window.util = { calculate };