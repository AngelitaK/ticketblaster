export interface CartData{
    product_id: bigint,
    account_id: bigint,
    product_name: string | null,
    description: string | null,
    price: string | null,
    size: string | null,
    quantity: bigint,
    images: string | null,
    created_on: string | null,
    category: string | null,
    for_women: boolean | null,
    for_men: boolean | null
}
