import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { SAMPLE_PRODUCTS } from './sample-products';
@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(@InjectModel(Product.name) private model: Model<ProductDocument>) {}
  async onModuleInit() {
    if (process.env.SEED_DEMO_PRODUCTS === 'true' && !(await this.model.exists({}))) await this.model.insertMany(SAMPLE_PRODUCTS);
  }
  create(dto: CreateProductDto) { return this.model.create(dto); }
  findAll() { return this.model.find().sort({ featured: -1, createdAt: -1, name: 1 }); }
  async findOne(id: string) {
    if (!isValidObjectId(id)) throw new NotFoundException('Product not found');
    const product = await this.model.findById(id);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);
    const product = await this.model.findByIdAndUpdate(id, dto, { new: true, runValidators: true });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
  async remove(id: string) {
    await this.findOne(id);
    await this.model.findByIdAndDelete(id);
    return { message: 'Product deleted' };
  }
}
