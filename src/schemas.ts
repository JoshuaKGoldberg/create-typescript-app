import { z } from "zod";

export const zEmails = z.object({
	github: z.string(),
	npm: z.string(),
});

export type Emails = z.infer<typeof zEmails>;

export const zContributor = z.object({
	avatar_url: z.string(),
	contributions: z.array(z.string()),
	login: z.string(),
	name: z.string(),
	profile: z.string(),
});

export type Contributor = z.infer<typeof zContributor>;

const zReadme = z.object({
	additional: z.string().optional(),
	explainer: z.string().optional(),
	footnotes: z.string().optional(),
	usage: z.string().optional(),
});

export const zDocumentation = z.object({
	development: z.string().optional(),
	readme: zReadme,
});

export type Documentation = z.infer<typeof zDocumentation>;

const zWorkflowVersion = z.object({
	hash: z.string().optional(),
	pinned: z.boolean().optional(),
});

const zWorkflowVersions = z.record(z.string(), zWorkflowVersion);

export const zWorkflowsVersions = z.record(z.string(), zWorkflowVersions);

export type WorkflowsVersions = z.infer<typeof zWorkflowsVersions>;

export const zRulesetBypassActor = z.object({
	actor_id: z.number().nullable(),
	actor_type: z.string(),
	bypass_mode: z.string(),
});

export type RulesetBypassActor = z.infer<typeof zRulesetBypassActor>;
