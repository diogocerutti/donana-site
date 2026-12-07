alter table "user" add column "role" text default 'operador' not null;

alter table "user" add column "active" boolean default false not null;

create table "rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);
