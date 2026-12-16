import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type ProductDocument = HydratedDocument<Product>;
export const CATEGORIES = ['Cleansers', 'Serums', 'Moisturizers', 'Sun Care', 'Toners', 'Masks'];
@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ required: true, enum: CATEGORIES }) category: string;
  @Prop({ required: true, min: 0 }) price: number;
  @Prop({ required: true, min: 0, default: 0 }) stock: number;
  @Prop({ required: true, trim: true }) size: string;
  @Prop({ required: true, trim: true }) description: string;
  @Prop({ trim: true, default: '' }) imageUrl: string;
  @Prop({ default: false }) featured: boolean;
}
export const ProductSchema = SchemaFactory.createForClass(Product);
