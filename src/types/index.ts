import { categoryMap } from "../utils/constants";

export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';
export type TPayment = 'card' | 'cash' | '';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
} 

export interface IBuyer {
    payment: TPayment;
    email: string;
    phone: string;
    address: string;
}

export type TValidation = Partial<Record<keyof IBuyer, string>>

export type TCardButtonText = 'Недоступно' | 'Купить' | 'Удалить из корзины';

export interface IDataProducts {
    total: number;
    items: IProduct[];
}

export interface IPostOrder extends IBuyer {
    total: number;
    items: string[];
}

export interface ISuccessOrder {
    id: string;
    total: number;
}

export interface IWrongOrder {
    error: string;
}

export type TCategory = keyof typeof categoryMap;