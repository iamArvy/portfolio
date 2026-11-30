CREATE TABLE `activity_events` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`type` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text,
	`description` text NOT NULL,
	`link` text
);
--> statement-breakpoint
CREATE INDEX `activity_created_idx` ON `activity_events` (`created_at`);--> statement-breakpoint
CREATE INDEX `activity_entity_idx` ON `activity_events` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE TABLE `content_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`version` integer NOT NULL,
	`snapshot` text NOT NULL,
	`change_description` text DEFAULT '' NOT NULL,
	`author` text DEFAULT 'admin' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `content_versions_entity_version_uq` ON `content_versions` (`entity_type`,`entity_id`,`version`);--> statement-breakpoint
CREATE INDEX `content_versions_entity_idx` ON `content_versions` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE TABLE `dashboard_prefs` (
	`id` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `ideas` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`category` text DEFAULT 'Project' NOT NULL,
	`tags` text NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'inbox' NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`updated_at` integer
);
--> statement-breakpoint
CREATE INDEX `ideas_status_idx` ON `ideas` (`status`);--> statement-breakpoint
CREATE INDEX `ideas_pinned_idx` ON `ideas` (`pinned`);--> statement-breakpoint
CREATE TABLE `media_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`pathname` text NOT NULL,
	`filename` text NOT NULL,
	`mime_type` text NOT NULL,
	`size` integer NOT NULL,
	`width` integer,
	`height` integer,
	`alt` text DEFAULT '' NOT NULL,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_assets_pathname_unique` ON `media_assets` (`pathname`);--> statement-breakpoint
CREATE INDEX `media_created_idx` ON `media_assets` (`created_at`);--> statement-breakpoint
CREATE INDEX `media_mime_idx` ON `media_assets` (`mime_type`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`type` text DEFAULT 'info' NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`link` text,
	`read` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `notifications_read_idx` ON `notifications` (`read`);--> statement-breakpoint
CREATE INDEX `notifications_created_idx` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`section` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer
);
--> statement-breakpoint
ALTER TABLE `blog` ADD `reading_minutes` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `blog` ADD `status` text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE `blog` ADD `published_at` integer;--> statement-breakpoint
ALTER TABLE `blog` ADD `scheduled_at` integer;--> statement-breakpoint
ALTER TABLE `blog` ADD `seo_title` text;--> statement-breakpoint
ALTER TABLE `blog` ADD `seo_description` text;--> statement-breakpoint
ALTER TABLE `blog` ADD `updated_at` integer;--> statement-breakpoint
CREATE INDEX `blog_status_idx` ON `blog` (`status`);--> statement-breakpoint
CREATE INDEX `blog_published_idx` ON `blog` (`published_at`);--> statement-breakpoint
CREATE INDEX `blog_scheduled_idx` ON `blog` (`scheduled_at`);--> statement-breakpoint
ALTER TABLE `projects` ADD `status` text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE `projects` ADD `published_at` integer;--> statement-breakpoint
ALTER TABLE `projects` ADD `seo_title` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `seo_description` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `sort_order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `projects` ADD `updated_at` integer;--> statement-breakpoint
CREATE INDEX `projects_status_idx` ON `projects` (`status`);--> statement-breakpoint
CREATE INDEX `projects_featured_idx` ON `projects` (`featured`);--> statement-breakpoint
CREATE INDEX `projects_type_idx` ON `projects` (`type_id`);--> statement-breakpoint
CREATE INDEX `projects_sort_idx` ON `projects` (`sort_order`);--> statement-breakpoint
ALTER TABLE `stack` ADD `website_url` text;--> statement-breakpoint
ALTER TABLE `stack` ADD `visible` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `stack` ADD `featured` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `stack` ADD `sort_order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `stack` ADD `updated_at` integer;--> statement-breakpoint
CREATE INDEX `stack_type_idx` ON `stack` (`type_id`);--> statement-breakpoint
CREATE INDEX `stack_sort_idx` ON `stack` (`sort_order`);--> statement-breakpoint
ALTER TABLE `stack_tool_categories` ADD `sort_order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `project_stack_stack_idx` ON `project_stack` (`stack_id`);