export interface RootXml {
    order: Order;
}

export interface Order {
    details:Details,
    fronts:{
        card: Card[];
    },
    backs:{
        card: Card[];
    },
    cardback:string;
}

export interface Details {
    quantity: number;
    bracket: number;
    stock: string;
    foil: boolean;
}

export interface Card {
    id: string;
    slots: string | number;
    name: string;
    query: string;
}