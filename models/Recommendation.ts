import { IFilter } from './Common'

export interface IRecommendationFilter extends IFilter {}

export interface IRecommendation {
    userId: string
    limit: number
}

export interface ITrackViewRequest {
    userId: string
    productId: number
    viewDurationSeconds?: number
}

export interface ITrackClickRequest {
    userId: string
    productId: number
    source?: string
}
