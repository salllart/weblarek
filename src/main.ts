import './scss/styles.scss';
import { Api } from './components/base/Api';
import { apiProducts } from './utils/data';
import { EventEmitter } from './components/base/Events';
import { API_URL, CDN_URL, fakeImage } from './utils/constants';
import { ensureElement, cloneTemplate } from './utils/utils';
import { Catalog } from './components/models/catalog';
import { Cart } from './components/models/cart';
import { Order } from './components/models/order';
import { LarekApi } from './components/communication layer/larekapi';
import { Modal } from './components/views/modal';
import { Header } from './components/views/header';
import { Basket } from './components/views/basket';
import { CardCatalog } from './components/views/cards/cardCatalog';
import { CardPreview } from './components/views/cards/cardPreview';
import { CardBasket } from './components/views/cards/cardBasket';
import { FormOrder } from './components/views/forms/formOrder';
import { FormContacts } from './components/views/forms/formContacts';
import { IProduct, TCategory, ISuccessOrder } from './types';
import { Gallery } from './components/views/gallery';
import { SuccessMessage } from './components/views/successMessage'

const api = new Api(API_URL);
const larekApi = new LarekApi(api);

const events = new EventEmitter();

const catalogModule = new Catalog(events);
const cartModule = new Cart(events);
const orderModule = new Order(events);

const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'));
const modal = new Modal(ensureElement<HTMLElement>('#modal-container'));
const cardPreview = new CardPreview(
    cloneTemplate('#card-preview'),
    { onBuy: () => events.emit('card:added/removed') }
);
const header = new Header(events, ensureElement<HTMLElement>('.header'));
const basket = new Basket(events, cloneTemplate('#basket'));
const formOrder = new FormOrder(events, cloneTemplate('#order'));
const formContacts = new FormContacts(events, cloneTemplate('#contacts'));
const successMessage = new SuccessMessage(events, cloneTemplate('#success'));

// larekApi.getData()
// .then(res => {
//     catalogModule.setProducts(res.items);
//     console.log(catalogModule.getProducts());
// })
// .catch(err => console.log(err));

events.on('catalog:changed', () => {
    const cards = catalogModule.getProducts().map((item) => {
        return new CardCatalog(
            cloneTemplate('#card-catalog'),
            { onClick: () => events.emit('card:selected', item)},
        ).render({
            category: item.category as TCategory,
            // image: `${CDN_URL}${item.image}`,
            image: fakeImage,
            title: item.title,
            price: item.price,    
        });
    });

    gallery.render({ items: cards })
});

catalogModule.setProducts(apiProducts.items);

events.on('card:selected', (item: IProduct) => {
    catalogModule.setCurrentProduct(item);
});

events.on('catalog:changed current', () => {
    const item = catalogModule.getCurrentProduct();
    if (item) {
        modal.render({
            content: cardPreview.render({
                category: item.category,
                // image: `${CDN_URL}${item.image}`,
                image: fakeImage,
                text: item.description,
                title: item.title,
                price: item.price,
                disabled: item.price ? false : true,
                buttonText: item.price
                    ? cartModule.isAvailable(item.id)
                        ? 'Удалить из корзины'
                        : 'Купить'
                    : 'Недоступно',
            }),
        });
    }
});

events.on('card:added/removed', () => {
    const item = catalogModule.getCurrentProduct();
    if (item) {
        if (cartModule.isAvailable(item.id)) {
            cartModule.removeProduct(item);
        } else {
            cartModule.addProduct(item);
        }
        modal.close();
    }

});

events.on('card-basket:removed', (item: IProduct) => {
    cartModule.removeProduct(item);
});

events.on('basket:open', () => {
    modal.render({
        content: basket.render({
            disabled: cartModule.numberOfProducts() ? false: true
        })
    });
});

events.on('cart:changed', () => {
    const cards = cartModule.getProducts().map((item, index) => {
        return new CardBasket(
            cloneTemplate('#card-basket'),
            { onRemove: () => events.emit('card-basket:removed', item)}
        ).render({
            index: index + 1,
            title: item.title,
            price: item.price,
        });
    });
    basket.render({
        disabled: cartModule.numberOfProducts() ? false : true,
        list: cards,
        price: cartModule.getTotal()
    });
    header.render({
        counter: cartModule.numberOfProducts()
    });
});

events.on('basket:submitted', () => {
    orderModule.clean();
    modal.render({
        content: formOrder.render()
    });
});

events.on('form:changed', (data: {field: 'payment' | 'address', value: string}) => {
    orderModule.setField(data.field, data.value);
});

events.on('order:changed', () => {
    const errors = orderModule.validate();
    const touchedOrder = orderModule.getFields().payment !== '' || orderModule.getFields().address !== '';
    formOrder.render({
        payment: orderModule.getFields().payment,
        address: orderModule.getFields().address,
        valid: errors.address === undefined && errors.payment === undefined,
        errors: touchedOrder ? [errors.address, errors.payment].join(' ') : '',
    });
    const touchedContacts = orderModule.getFields().phone !== '' || orderModule.getFields().email !== ''
    formContacts.render({
        phone: orderModule.getFields().phone,
        email: orderModule.getFields().email,
        valid: errors.phone === undefined && errors.email === undefined,
        errors: touchedContacts ? [errors.phone, errors.email].join(' ') : '',
    })
});

events.on('form-order:submitted', () => {
    modal.render({
        content: formContacts.render()
    })
});

events.on('form-contacts:submitted', async () => {
    try {
        const order = {
            ...orderModule.getFields(),
            total: cartModule.getTotal(),
            items: cartModule.getProducts().map((product) => product.id)
        }

        // const response = await larekApi.makeOrder(order) as ISuccessOrder;
        modal.render({
            // content: successMessage.render({ description: `Списано ${response.total} синапсов`})
            content: successMessage.render({ description: `Списано ${cartModule.getTotal()} синапсов`})
        })
        cartModule.clean();
        orderModule.clean();
    } catch (e) {
        console.log(e);
    }
});

events.on('message:closed', () => {
    modal.close();
})
