import { IFilter } from './Common'

export interface IFeature {
    id: number
    name: string
}

export interface IFeatureCreate {
    name: string
}

export interface IFeatureUpdate extends IFeatureCreate {
    id: number
}

export interface IFeatureFilter extends IFilter {}
