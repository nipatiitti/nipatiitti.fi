CREATE TABLE `project` (
	`id` integer PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`language` text,
	`topics` text DEFAULT '[]' NOT NULL,
	`stars` integer DEFAULT 0 NOT NULL,
	`homepage` text,
	`created_at` text NOT NULL,
	`pushed_at` text NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`readme_html` text,
	`readme_synced_at` integer,
	`synced_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `project_slug_unique` ON `project` (`slug`);