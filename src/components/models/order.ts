import type { IBuyer, TValidation } from '../../types';
import { IEvents } from '../base/Events';

export class Order {
    constructor(protected evnets: IEvents) {}

    protected customerInfo: IBuyer = {
        payment: '',
        email: '',
        phone: '',
        address: '',
    };

    setField<T extends keyof IBuyer>(field: T, value: IBuyer[T]): void {
        this.customerInfo[field] = value;
        this.evnets.emit('order:changed');
    }

    getFields(): IBuyer {
        return this.customerInfo;
    }

    clean(): void {
        const fields = Object.keys(this.customerInfo) as (keyof IBuyer)[];
        fields.forEach((field) => {
            this.customerInfo[field] = '';
        })
        this.evnets.emit('order:changed');
    }

    validate(): TValidation {
        const validation: TValidation = {};

        if (this.customerInfo.address === '') {
            validation.address = 'Необходимо указать адрес';
        }
        if (this.customerInfo.payment === '') {
            validation.payment = 'Вид оплаты не выбран';
        }
        if (this.customerInfo.email === '') {
            validation.email = 'Укажите емэйл';
        }
        if (this.customerInfo.phone === '') {
            validation.phone = 'Укажите телефон';
        }

        return validation;
    }
}
