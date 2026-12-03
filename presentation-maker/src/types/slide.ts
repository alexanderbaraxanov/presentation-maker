import type { SlideObject} from './objects.ts';

type Slide = {
    id: string;
    name: string;
    slideObjects: SlideObject[];
    background: Background;
} 

type Background = ColorBackground | GradientBackground | ImageBackground | NoneBackground | null

type NoneBackground = {
    type: 'none';
}

type ColorBackground = {
    type: 'color';
    color: string;
}

type GradientBackground = {
    type: 'gradient';
    colors: string[];
    angle?: number;
    gradientType?: GradientType;
}

type GradientType = "linear" | "radial";

type ImageBackground = {
    type: 'image';
    src: string;
}

export type { 
    Slide, 
    Background, 
    SlideObject,
    GradientType
};