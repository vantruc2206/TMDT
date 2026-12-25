-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE catalog.categories (
  id bigint NOT NULL DEFAULT nextval('catalog.categories_id_seq'::regclass),
  name character varying NOT NULL,
  slug character varying NOT NULL UNIQUE,
  parent_id bigint,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  CONSTRAINT categories_pkey PRIMARY KEY (id),
  CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES catalog.categories(id)
);
CREATE TABLE catalog.products (
  id bigint NOT NULL DEFAULT nextval('catalog.products_id_seq'::regclass),
  name character varying NOT NULL,
  slug character varying NOT NULL UNIQUE,
  description text,
  category_id bigint,
  base_price numeric NOT NULL CHECK (base_price >= 0::numeric),
  status USER-DEFINED NOT NULL DEFAULT 'draft'::catalog.product_status,
  avg_rating numeric NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  search_vector tsvector,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  CONSTRAINT products_pkey PRIMARY KEY (id),
  CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id)
);
CREATE TABLE catalog.product_images (
  id bigint NOT NULL DEFAULT nextval('catalog.product_images_id_seq'::regclass),
  product_id bigint NOT NULL,
  image_url character varying NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean DEFAULT false,
  CONSTRAINT product_images_pkey PRIMARY KEY (id),
  CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id)
);
CREATE TABLE catalog.product_variants (
  id bigint NOT NULL DEFAULT nextval('catalog.product_variants_id_seq'::regclass),
  product_id bigint NOT NULL,
  sku character varying NOT NULL UNIQUE,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  price numeric NOT NULL CHECK (price >= 0::numeric),
  image_url character varying,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_variants_pkey PRIMARY KEY (id),
  CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id)
);
CREATE TABLE catalog.warehouses (
  id bigint NOT NULL DEFAULT nextval('catalog.warehouses_id_seq'::regclass),
  name character varying NOT NULL,
  address character varying,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT warehouses_pkey PRIMARY KEY (id)
);
CREATE TABLE catalog.inventory (
  id bigint NOT NULL DEFAULT nextval('catalog.inventory_id_seq'::regclass),
  sku character varying NOT NULL,
  warehouse_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reserved_quantity integer NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  version integer NOT NULL DEFAULT 0,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT inventory_pkey PRIMARY KEY (id),
  CONSTRAINT inventory_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku),
  CONSTRAINT inventory_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)
);
CREATE TABLE catalog.attributes (
  id bigint NOT NULL DEFAULT nextval('catalog.attributes_id_seq'::regclass),
  name character varying NOT NULL,
  code character varying NOT NULL,
  data_type character varying NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT attributes_pkey PRIMARY KEY (id)
);
CREATE TABLE catalog.category_attributes (
  category_id bigint NOT NULL,
  attribute_id bigint NOT NULL,
  is_required boolean NOT NULL,
  sort_order integer NOT NULL,
  CONSTRAINT category_attributes_pkey PRIMARY KEY (category_id, attribute_id),
  CONSTRAINT category_attributes_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id),
  CONSTRAINT category_attributes_attribute_id_fkey FOREIGN KEY (attribute_id) REFERENCES catalog.attributes(id)
);
CREATE TABLE catalog.product_reviews (
  id bigint NOT NULL DEFAULT nextval('catalog.product_reviews_id_seq'::regclass),
  product_id bigint NOT NULL,
  user_id bigint,
  author_name character varying NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title character varying,
  content text NOT NULL,
  is_verified_purchase boolean NOT NULL DEFAULT false,
  helpful_count integer NOT NULL DEFAULT 0,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_reviews_pkey PRIMARY KEY (id),
  CONSTRAINT product_reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id),
  CONSTRAINT product_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id)
);

CREATE TABLE marketing.articles (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  title character varying(255) NOT NULL,
  slug character varying(280) NOT NULL UNIQUE,
  village character varying(120) NOT NULL DEFAULT 'Thái Mỹ · Củ Chi',
  summary text NOT NULL,
  content text NOT NULL,
  image_url character varying(500),
  author_name character varying(120) NOT NULL DEFAULT 'Ban biên tập Nếp Tre',
  views integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  status character varying(20) NOT NULL DEFAULT 'published',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT articles_pkey PRIMARY KEY (id)
);
