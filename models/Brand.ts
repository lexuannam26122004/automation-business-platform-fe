import { IFilter } from './Common'

export interface IBrand {
    id: number
    name: string
}

export interface IBrandCreate {
    name: string
}

export interface IBrandUpdate extends IBrandCreate {
    id: number
}

export interface IBrandFilter extends IFilter {}
