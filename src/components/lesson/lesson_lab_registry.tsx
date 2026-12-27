import { lazy } from 'react';

/**
 * Lazy registry of every interactive lab / studio / diagram that a lesson can
 * embed. Extracted from UniversityLessonView so the lesson view itself stays
 * focused on layout and reading flow; behaviour is unchanged (same lazy
 * imports, same component identities).
 */
export const HighwayVisualStudio = lazy(() =>
  import('../HighwayVisualStudio').then((m) => ({ default: m.HighwayVisualStudio }))
);
export const StaticsLessonDiagram = lazy(() =>
  import('../StaticsLessonDiagram').then((m) => ({ default: m.StaticsLessonDiagram }))
);
export const StructuralDiagram = lazy(() =>
  import('../StructuralDiagram').then((m) => ({ default: m.StructuralDiagram }))
);
export const StructuralIntroSandbox = lazy(() =>
  import('../StructuralIntroSandbox').then((m) => ({ default: m.StructuralIntroSandbox }))
);
export const DeterminateStructuresLab = lazy(() =>
  import('../DeterminateStructuresLab').then((m) => ({ default: m.DeterminateStructuresLab }))
);
export const IndeterminateStructuresLab = lazy(() =>
  import('../IndeterminateStructuresLab').then((m) => ({ default: m.IndeterminateStructuresLab }))
);
export const EnergyMethodsLab = lazy(() =>
  import('../EnergyMethodsLab').then((m) => ({ default: m.EnergyMethodsLab }))
);
export const MatrixStiffnessLab = lazy(() =>
  import('../MatrixStiffnessLab').then((m) => ({ default: m.MatrixStiffnessLab }))
);
export const MovingLoadSpecialLab = lazy(() =>
  import('../MovingLoadSpecialLab').then((m) => ({ default: m.MovingLoadSpecialLab }))
);
export const BridgeSystemsInteractiveLab = lazy(() =>
  import('../fac11/BridgeSystemsInteractiveLab').then((m) => ({
    default: m.BridgeSystemsInteractiveLab,
  }))
);
export const BridgeGirderDesignLab = lazy(() =>
  import('../fac11/BridgeGirderDesignLab').then((m) => ({
    default: m.BridgeGirderDesignLab,
  }))
);
export const TunnelRockSupportLab = lazy(() =>
  import('../fac11/TunnelRockSupportLab').then((m) => ({
    default: m.TunnelRockSupportLab,
  }))
);
export const UndergroundStationExcavationLab = lazy(() =>
  import('../fac11/UndergroundStationExcavationLab').then((m) => ({
    default: m.UndergroundStationExcavationLab,
  }))
);
export const TallBuildingWindLab = lazy(() =>
  import('../fac11/TallBuildingWindLab').then((m) => ({
    default: m.TallBuildingWindLab,
  }))
);
export const CraneRunwayGirderLab = lazy(() =>
  import('../fac11/CraneRunwayGirderLab').then((m) => ({
    default: m.CraneRunwayGirderLab,
  }))
);
export const OffshoreWaveMorisonLab = lazy(() =>
  import('../fac11/OffshoreWaveMorisonLab').then((m) => ({
    default: m.OffshoreWaveMorisonLab,
  }))
);
export const CoastalBreakwaterScourLab = lazy(() =>
  import('../fac11/CoastalBreakwaterScourLab').then((m) => ({
    default: m.CoastalBreakwaterScourLab,
  }))
);
export const ShellCableSpatialLab = lazy(() =>
  import('../fac11/ShellCableSpatialLab').then((m) => ({
    default: m.ShellCableSpatialLab,
  }))
);
export const StabilityNonlinearLab = lazy(() =>
  import('../StabilityNonlinearLab').then((m) => ({ default: m.StabilityNonlinearLab }))
);
export const DynamicsSeismicLab = lazy(() =>
  import('../DynamicsSeismicLab').then((m) => ({ default: m.DynamicsSeismicLab }))
);
export const FemSoftwareLab = lazy(() =>
  import('../FemSoftwareLab').then((m) => ({ default: m.FemSoftwareLab }))
);
export const ChopraMultimediaStudio = lazy(() =>
  import('../ChopraMultimediaStudio').then((m) => ({ default: m.ChopraMultimediaStudio }))
);
export const ChopraCh01MasteryStudio = lazy(() =>
  import('../ChopraCh01MasteryStudio').then((m) => ({ default: m.ChopraCh01MasteryStudio }))
);
export const ChopraCh01TextbookStudio = lazy(() =>
  import('../ChopraCh01TextbookStudio').then((m) => ({ default: m.ChopraCh01TextbookStudio }))
);
export const ChopraCh02MasteryStudio = lazy(() =>
  import('../ChopraCh02MasteryStudio').then((m) => ({ default: m.ChopraCh02MasteryStudio }))
);
export const ChopraCh03TextbookStudio = lazy(() =>
  import('../ChopraCh03TextbookStudio').then((m) => ({ default: m.ChopraCh03TextbookStudio }))
);
export const ChopraCh04TextbookStudio = lazy(() =>
  import('../ChopraCh04TextbookStudio').then((m) => ({ default: m.ChopraCh04TextbookStudio }))
);
export const PeriodComparison = lazy(() =>
  import('../chopra/TimeStepLab').then(m => ({ default: m.PeriodComparison }))
);
export const ChopraCh05TextbookStudio = lazy(() => import('../chopra/ChopraCh05TextbookStudio'));
export const ChopraCh01AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh01AudioPlayer }))
);
export const ChopraCh02AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh02AudioPlayer }))
);
export const ChopraCh03AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh03AudioPlayer }))
);
export const ChopraCh04AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh04AudioPlayer }))
);
export const ChopraCh06AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh06AudioPlayer }))
);
export const ChopraCh06TextbookStudio = lazy(() => import('../chopra/ChopraCh06TextbookStudio'));
export const ChopraCh07AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh07AudioPlayer }))
);
export const ChopraCh07TextbookStudio = lazy(() => import('../chopra/ChopraCh07TextbookStudio'));
export const ChopraCh08AudioPlayer = lazy(() =>
  import('../ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh08AudioPlayer }))
);
export const ChopraCh08TextbookStudio = lazy(() => import('../chopra/ChopraCh08TextbookStudio'));
export const studyChapters = {
  f7_ch01: { fa: 'معادلهٔ حرکت و مدل‌سازی سازه', en: 'Modelling and equations of motion', Player: ChopraCh01AudioPlayer, Studio: ChopraCh01TextbookStudio },
  f7_ch02: { fa: 'ارتعاش آزاد و میرایی', en: 'Free vibration and damping', Player: ChopraCh02AudioPlayer, Studio: ChopraCh02MasteryStudio },
  f7_ch03: { fa: 'پاسخ به تحریک هارمونیک و تناوبی', en: 'Harmonic and periodic excitation', Player: ChopraCh03AudioPlayer, Studio: ChopraCh03TextbookStudio },
  f7_ch04: { fa: 'پاسخ به بار دلخواه، پله‌ای و پالسی', en: 'Arbitrary, step and pulse loads', Player: ChopraCh04AudioPlayer, Studio: ChopraCh04TextbookStudio },
  f7_ch06: { fa: 'پاسخ لرزه‌ای سازه‌های خطی و طیف پاسخ', en: 'Linear earthquake response and spectra', Player: ChopraCh06AudioPlayer, Studio: ChopraCh06TextbookStudio },
  f7_ch07: { fa: 'تسلیم سازه و شکل‌پذیری در زلزله', en: 'Yielding and ductility in earthquakes', Player: ChopraCh07AudioPlayer, Studio: ChopraCh07TextbookStudio },
  f7_ch08: { fa: 'سیستم‌های تعمیم‌یافته و روش ریلی', en: 'Generalized SDOF systems and Rayleigh’s method', Player: ChopraCh08AudioPlayer, Studio: ChopraCh08TextbookStudio },
};

export const ChopraStudyPackStudio = lazy(() =>
  import('../ChopraStudyPackStudio').then((m) => ({ default: m.ChopraStudyPackStudio }))
);
export const CapstoneProjectsLab = lazy(() =>
  import('../CapstoneProjectsLab').then((m) => ({ default: m.CapstoneProjectsLab }))
);
export const SteelMaterialsIntroLab = lazy(() =>
  import('../SteelMaterialsIntroLab').then((m) => ({ default: m.SteelMaterialsIntroLab }))
);
export const SteelSectionsDesignLab = lazy(() =>
  import('../SteelSectionsDesignLab').then((m) => ({ default: m.SteelSectionsDesignLab }))
);
export const SteelConnectionsDesignLab = lazy(() =>
  import('../SteelConnectionsDesignLab').then((m) => ({ default: m.SteelConnectionsDesignLab }))
);
export const SteelMembersDesignLab = lazy(() =>
  import('../SteelMembersDesignLab').then((m) => ({ default: m.SteelMembersDesignLab }))
);
export const SteelSeismicFramesLab = lazy(() =>
  import('../SteelSeismicFramesLab').then((m) => ({ default: m.SteelSeismicFramesLab }))
);
export const SteelIndustrialStructuresLab = lazy(() =>
  import('../SteelIndustrialStructuresLab').then((m) => ({ default: m.SteelIndustrialStructuresLab }))
);
export const SteelFabricationDurabilityLab = lazy(() =>
  import('../SteelFabricationDurabilityLab').then((m) => ({ default: m.SteelFabricationDurabilityLab }))
);
export const SteelAdvancedAnalysisLab = lazy(() =>
  import('../SteelAdvancedAnalysisLab').then((m) => ({ default: m.SteelAdvancedAnalysisLab }))
);
export const SteelSoftwareWorkflowLab = lazy(() =>
  import('../SteelSoftwareWorkflowLab').then((m) => ({ default: m.SteelSoftwareWorkflowLab }))
);
export const SteelCapstoneProjectsLab = lazy(() =>
  import('../SteelCapstoneProjectsLab').then((m) => ({ default: m.SteelCapstoneProjectsLab }))
);
export const ConcreteMaterialsLab = lazy(() =>
  import('../ConcreteMaterialsLab').then((m) => ({ default: m.ConcreteMaterialsLab }))
);
export const ConcreteMixFreshLab = lazy(() =>
  import('../ConcreteMixFreshLab').then((m) => ({ default: m.ConcreteMixFreshLab }))
);
export const ConcreteHardenedLab = lazy(() =>
  import('../ConcreteHardenedLab').then((m) => ({ default: m.ConcreteHardenedLab }))
);
export const ConcreteExecutionQcLab = lazy(() =>
  import('../ConcreteExecutionQcLab').then((m) => ({ default: m.ConcreteExecutionQcLab }))
);
export const ConcreteDurabilitySpecialLab = lazy(() =>
  import('../ConcreteDurabilitySpecialLab').then((m) => ({ default: m.ConcreteDurabilitySpecialLab }))
);
export const ConcreteRcMembersLab = lazy(() =>
  import('../ConcreteRcMembersLab').then((m) => ({ default: m.ConcreteRcMembersLab }))
);
export const ConcreteRcAdvancedLab = lazy(() =>
  import('../ConcreteRcAdvancedLab').then((m) => ({ default: m.ConcreteRcAdvancedLab }))
);
export const ConcreteAdvancedStudio = lazy(() =>
  import('../ConcreteAdvancedStudio').then((m) => ({ default: m.ConcreteAdvancedStudio }))
);
export const GeotechDiagram = lazy(() =>
  import('../GeotechDiagram').then((m) => ({ default: m.GeotechDiagram }))
);
export const HighwayDiagram = lazy(() =>
  import('../HighwayDiagram').then((m) => ({ default: m.HighwayDiagram }))
);
export const ConcreteDiagram = lazy(() =>
  import('../ConcreteDiagram').then((m) => ({ default: m.ConcreteDiagram }))
);
export const SteelDiagram = lazy(() =>
  import('../SteelDiagram').then((m) => ({ default: m.SteelDiagram }))
);
export const SeismicDiagram = lazy(() =>
  import('../SeismicDiagram').then((m) => ({ default: m.SeismicDiagram }))
);
export const WaterEnvDiagram = lazy(() =>
  import('../WaterEnvDiagram').then((m) => ({ default: m.WaterEnvDiagram }))
);
export const FluidMechanicsStudio = lazy(() =>
  import('../FluidMechanicsStudio').then((m) => ({ default: m.FluidMechanicsStudio }))
);
export const FluidMechanicsCourseHub = lazy(() =>
  import('../FluidMechanicsCourseHub').then((m) => ({ default: m.FluidMechanicsCourseHub }))
);
export const SurveyingDiagram = lazy(() =>
  import('../SurveyingDiagram').then((m) => ({ default: m.SurveyingDiagram }))
);
export const ConstructionDiagram = lazy(() =>
  import('../ConstructionDiagram').then((m) => ({ default: m.ConstructionDiagram }))
);
export const SpecialStructuresDiagram = lazy(() =>
  import('../SpecialStructuresDiagram').then((m) => ({ default: m.SpecialStructuresDiagram }))
);
export const MathLessonDiagram = lazy(() =>
  import('../MathLessonDiagram').then((m) => ({ default: m.MathLessonDiagram }))
);
export const MathCalculusLab = lazy(() =>
  import('../MathCalculusLab').then((m) => ({ default: m.MathCalculusLab }))
);
export const MathLinearAlgebraLab = lazy(() =>
  import('../MathLinearAlgebraLab').then((m) => ({ default: m.MathLinearAlgebraLab }))
);
export const MathOdeFourierLab = lazy(() =>
  import('../MathOdeFourierLab').then((m) => ({ default: m.MathOdeFourierLab }))
);
export const MathNumericalLab = lazy(() =>
  import('../MathNumericalLab').then((m) => ({ default: m.MathNumericalLab }))
);
export const MathStatsLab = lazy(() =>
  import('../MathStatsLab').then((m) => ({ default: m.MathStatsLab }))
);
export const MathOptimizationLab = lazy(() =>
  import('../MathOptimizationLab').then((m) => ({ default: m.MathOptimizationLab }))
);
export const MathCivilModelingLab = lazy(() =>
  import('../MathCivilModelingLab').then((m) => ({ default: m.MathCivilModelingLab }))
);
export const ConstructionFoundationsLab = lazy(() =>
  import('../construction/ConstructionFoundationsLab').then((m) => ({ default: m.ConstructionFoundationsLab }))
);
export const ConstructionTakeoffLab = lazy(() =>
  import('../construction/ConstructionTakeoffLab').then((m) => ({ default: m.ConstructionTakeoffLab }))
);
export const ConstructionEstimatingLab = lazy(() =>
  import('../construction/ConstructionEstimatingLab').then((m) => ({ default: m.ConstructionEstimatingLab }))
);
export const ConstructionPriceListLab = lazy(() =>
  import('../construction/ConstructionPriceListLab').then((m) => ({ default: m.ConstructionPriceListLab }))
);
export const ConstructionEscalationLab = lazy(() =>
  import('../construction/ConstructionEscalationLab').then((m) => ({ default: m.ConstructionEscalationLab }))
);
export const ConstructionBillingLab = lazy(() =>
  import('../construction/ConstructionBillingLab').then((m) => ({ default: m.ConstructionBillingLab }))
);
export const ConstructionContractsLab = lazy(() =>
  import('../construction/ConstructionContractsLab').then((m) => ({ default: m.ConstructionContractsLab }))
);
export const ConstructionPlanningControlLab = lazy(() =>
  import('../construction/ConstructionPlanningControlLab').then((m) => ({ default: m.ConstructionPlanningControlLab }))
);
export const ConstructionSiteExecutionLab = lazy(() =>
  import('../construction/ConstructionSiteExecutionLab').then((m) => ({ default: m.ConstructionSiteExecutionLab }))
);
export const ConstructionCostRiskSafetyLab = lazy(() =>
  import('../construction/ConstructionCostRiskSafetyLab').then((m) => ({ default: m.ConstructionCostRiskSafetyLab }))
);
export const ConstructionBimInfoLab = lazy(() =>
  import('../construction/ConstructionBimInfoLab').then((m) => ({ default: m.ConstructionBimInfoLab }))
);
