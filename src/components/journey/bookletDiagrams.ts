import { renderGeotech1405Diagram } from './Geotech1405Diagrams';
import { renderMathSolids1405Diagram } from './MathSolids1405Diagrams';
import { renderFluidsDesign1405Diagram } from './FluidsDesign1405Diagrams';
import { renderSolids1404Diagram } from './Solids1404Diagrams';
import { renderGeoFluidsDesign1404Diagram } from './GeoFluidsDesign1404Diagrams';
import { renderSolids1402Diagram } from './Solids1402Diagrams';
import { renderGeoFluids1402Diagram } from './GeoFluids1402Diagrams';
import { renderDesign1402Diagram } from './Design1402Diagrams';
import { renderSolids1403Diagram } from './Solids1403Diagrams';
import { renderGeoFluids1403Diagram } from './GeoFluids1403Diagrams';
import { renderDesign1403Diagram } from './Design1403Diagrams';
import { renderSolids1401Diagram } from './Solids1401Diagrams';
import { renderGeoFluids1401Diagram } from './GeoFluids1401Diagrams';
import { renderDesign1401Diagram } from './Design1401Diagrams';
import { renderSolids1400Diagram } from './Solids1400Diagrams';
import { renderGeoFluids1400Diagram } from './GeoFluids1400Diagrams';
import { renderDesign1400Diagram } from './Design1400Diagrams';

import { getGeotech1405OptionDiagram } from './Geotech1405Diagrams';
import { getMathSolids1405OptionDiagram } from './MathSolids1405Diagrams';
import { getSolids1402OptionDiagram } from './Solids1402Diagrams';
import { getGeoFluids1402OptionDiagram } from './GeoFluids1402Diagrams';
import { getGeoFluids1403OptionDiagram } from './GeoFluids1403Diagrams';
import { getDesign1403OptionDiagram } from './Design1403Diagrams';
import { getSolids1401OptionDiagram } from './Solids1401Diagrams';
import { getGeoFluids1401OptionDiagram } from './GeoFluids1401Diagrams';
import { getDesign1401OptionDiagram } from './Design1401Diagrams';
import { getSolids1400OptionDiagram } from './Solids1400Diagrams';

export function technicalDiagram(id: string | undefined, fa: boolean) {
  return renderGeotech1405Diagram(id, fa) ??
    renderMathSolids1405Diagram(id, fa) ??
    renderFluidsDesign1405Diagram(id, fa) ??
    renderSolids1404Diagram(id, fa) ??
    renderGeoFluidsDesign1404Diagram(id, fa) ??
    renderSolids1402Diagram(id, fa) ??
    renderGeoFluids1402Diagram(id, fa) ??
    renderDesign1402Diagram(id, fa) ??
    renderSolids1403Diagram(id, fa) ??
    renderGeoFluids1403Diagram(id, fa) ??
    renderDesign1403Diagram(id, fa) ??
    renderSolids1401Diagram(id, fa) ??
    renderGeoFluids1401Diagram(id, fa) ??
    renderDesign1401Diagram(id, fa) ??
    renderSolids1400Diagram(id, fa) ??
    renderGeoFluids1400Diagram(id, fa) ??
    renderDesign1400Diagram(id, fa);
}

export function optionDiagram(id: string, choice: 1 | 2 | 3 | 4) {
  return getGeotech1405OptionDiagram(id, choice) ??
    getMathSolids1405OptionDiagram(id, choice) ??
    getSolids1402OptionDiagram(id, choice) ??
    getGeoFluids1402OptionDiagram(id, choice) ??
    getGeoFluids1403OptionDiagram(id, choice) ??
    getDesign1403OptionDiagram(id, choice) ??
    getSolids1401OptionDiagram(id, choice) ??
    getGeoFluids1401OptionDiagram(id, choice) ??
    getDesign1401OptionDiagram(id, choice) ??
    getSolids1400OptionDiagram(id, choice);
}
