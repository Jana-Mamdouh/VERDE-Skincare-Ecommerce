require('../products-service/node_modules/reflect-metadata');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {OrdersService} = require('../products-service/dist/orders/orders.service.js');
const {InternalGuard} = require('../products-service/dist/internal.guard.js');
const {ProductsProxyController, OrdersProxyController} = require('../gateway/dist/products.controller.js');
const {CreateProductDto} = require('../products-service/dist/products/products.dto.js');
const {CreateOrderDto} = require('../products-service/dist/orders/orders.dto.js');
const {plainToInstance} = require('../products-service/node_modules/class-transformer');
const {validateSync} = require('../products-service/node_modules/class-validator');
const {AuthService} = require('../auth-service/dist/auth.service.js');
const {SAMPLE_PRODUCTS} = require('../products-service/dist/products/sample-products.js');
const p=SAMPLE_PRODUCTS[0];
const dto={customerName:'Test Customer',phone:'01012345678',address:'Test street, Cairo, Egypt',items:[{productId:p._id,quantity:2}]};

test('sample products meet catalog requirements and all images exist', () => {
  assert.equal(SAMPLE_PRODUCTS.length,6);
  for(const {_id,...fields} of SAMPLE_PRODUCTS){
    assert.equal(_id.length,24);
    assert.equal(validateSync(plainToInstance(CreateProductDto, fields)).length,0);
    assert.ok(require('node:fs').existsSync('frontend/public'+fields.imageUrl));
  }
});
test('DTO rejects invalid price, category, stock and unsafe image URL',()=>{
  const {_id,...fields}=p;
  const errors=validateSync(plainToInstance(CreateProductDto,{...fields,price:-50,category:'unknown',stock:1.5,imageUrl:'javascript:alert(1)'}));
  assert.equal(errors.length,4);
});
test('nested order fields validate and reject negative quantities',()=>{
  assert.equal(validateSync(plainToInstance(CreateOrderDto,dto)).length,0);
  assert.ok(validateSync(plainToInstance(CreateOrderDto,{...dto,items:[{productId:p._id,quantity:-1}]})).length>0);
});
test('order price is server calculated and duplicate lines combined',async()=>{
  const service=new OrdersService({create:async x=>x},{find:async()=>[{...p,id:p._id}]});
  const order=await service.create({...dto,items:[...dto.items,{productId:p._id,quantity:1}],subtotal:1},'customer-1');
  assert.equal(order.customerId,'customer-1');assert.equal(order.items.length,1);assert.equal(order.items[0].quantity,3);
  assert.equal(order.subtotal,960);assert.equal(order.delivery,60);assert.equal(order.total,1020);
});
test('free delivery and insufficient availability checks',async()=>{
  const service=new OrdersService({create:async x=>x},{find:async()=>[{...p,id:p._id,stock:5}]});
  const order=await service.create({...dto,items:[{productId:p._id,quantity:4}]},'c');assert.equal(order.delivery,0);assert.equal(order.total,1280);
  await assert.rejects(()=>service.create({...dto,items:[{productId:p._id,quantity:6}]},'c'),/unavailable/);
});
test('orders list scoped to customer unless administrator',()=>{
  const orders={find:query=>({sort:()=>query})};
  const service=new OrdersService(orders,{});
  assert.deepEqual(service.list('customer-1',false),{customerId:'customer-1'});
  assert.deepEqual(service.list('customer-1',true),{});
});
test('internal gateway key is required',()=>{
  const orig=process.env.INTERNAL_API_KEY;process.env.INTERNAL_API_KEY='a'.repeat(32);
  const context=key=>({switchToHttp:()=>({getRequest:()=>({headers:{'x-internal-key':key}})})});
  try {assert.throws(()=>new InternalGuard().canActivate(context('bad')),/denied/);assert.equal(new InternalGuard().canActivate(context('a'.repeat(32))),true);}
  finally{if(orig===undefined)delete process.env.INTERNAL_API_KEY;else process.env.INTERNAL_API_KEY=orig;}
});
test('gateway catalog mutations and order status updates require admin',()=>{
  const proxy={forward:(...args)=>args}; const products=new ProductsProxyController(proxy);const orders=new OrdersProxyController(proxy);
  const user={user:{id:'c',role:'customer'}},admin={user:{id:'a',role:'admin'}};
  assert.throws(()=>products.create({},user),/Admin/);assert.throws(()=>products.update(p._id,{},user),/Admin/);assert.throws(()=>products.remove(p._id,user),/Admin/);assert.throws(()=>orders.update(p._id,{},user),/Admin/);
  assert.equal(products.create({},admin)[2],'POST');assert.equal(products.list()[2],'GET');
});
test('signup ignores forged role and hashes passwords',async()=>{
  let saved;
  const model={findOne:async()=>null,create:async payload=>{saved=payload;return {...payload,id:'user-id'};}};
  const auth=new AuthService(model,{signAsync:async()=> 'token'});
  const result=await auth.signup({name:'Test',email:'TEST@EXAMPLE.COM',password:'SecretPassword123',role:'admin'});
  assert.equal(saved.role,'customer');assert.equal(result.user.role,'customer');assert.equal(saved.email,'test@example.com');assert.notEqual(saved.password,'SecretPassword123');
});
