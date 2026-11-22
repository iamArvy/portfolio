CREATE TABLE `stack_tool_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `stack_tool_categories_slug_unique` ON `stack_tool_categories` (`slug`);--> statement-breakpoint
ALTER TABLE `stack` ADD `type_id` text REFERENCES stack_tool_categories(id);