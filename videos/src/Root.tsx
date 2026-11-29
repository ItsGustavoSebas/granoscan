import {Composition} from 'remotion';
import {GranoScan} from './Grano';
import {CuboCarga} from './Cubo';
import {Demo, DemoVertical, DEMO_FRAMES} from './Demo';

export const Root = () => (
  <>
    <Composition id="GranoScan" component={GranoScan} durationInFrames={1417} fps={30} width={1920} height={1080} />
    <Composition id="CuboCarga" component={CuboCarga} durationInFrames={1281} fps={30} width={1920} height={1080} />
    <Composition id="Demo" component={Demo} durationInFrames={DEMO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="DemoVertical" component={DemoVertical} durationInFrames={DEMO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
