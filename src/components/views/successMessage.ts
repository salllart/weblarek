import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';
import { IEvents } from '../base/Events';

interface ISuccesMessage {
    description: string;
}

export class SuccessMessage extends Component<ISuccesMessage> {
    protected descriptionElement: HTMLElement;
    protected buttonElement: HTMLButtonElement;

    constructor(protected events: IEvents, protected container: HTMLElement) {
        super(container);

        this.descriptionElement = ensureElement<HTMLElement>('.order-success__description', this.container);
        this.buttonElement = ensureElement<HTMLButtonElement>('.order-success__close', this.container);

        this.buttonElement.addEventListener('click', () => events.emit('message:closed'));
    }

    protected set description(value: string) {
        this.descriptionElement.textContent = value;
    }
}