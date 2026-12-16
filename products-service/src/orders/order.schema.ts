import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type OrderDocument = HydratedDocument<Order>;
export const STATUSES = ['pending', 'confirmed', 'shipped', 'cancelled'] as const;
@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, index: true }) customerId: string;
  @Prop({ required: true }) customerName: string;
  @Prop({ required: true }) phone: string;
  @Prop({ required: true }) address: string;
  @Prop({ type: [{ productId: String, name: String, price: Number, quantity: Number, _id: false }], required: true }) items: {productId: string; name: string; price: number; quantity: number}[];
  @Prop({ required: true }) subtotal: number;
  @Prop({ required: true }) delivery: number;
  @Prop({ required: true }) total: number;
  @Prop({ type: String, enum: STATUSES, default: 'pending' }) status: typeof STATUSES[number];
}
export const OrderSchema = SchemaFactory.createForClass(Order);
