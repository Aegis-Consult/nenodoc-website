
CREATE TYPE public.cms_role AS ENUM ('admin','approver','editor');

CREATE TABLE public.cms_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  last_seen timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cms_users TO authenticated;
GRANT ALL ON public.cms_users TO service_role;
ALTER TABLE public.cms_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_users_self ON public.cms_users FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.cms_user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.cms_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.cms_user_roles TO authenticated;
GRANT ALL ON public.cms_user_roles TO service_role;
ALTER TABLE public.cms_user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_roles_self ON public.cms_user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_cms_role(_user_id uuid, _role public.cms_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.cms_user_roles r
    JOIN public.cms_users u ON u.user_id = r.user_id AND u.active
    WHERE r.user_id = _user_id AND r.role = _role
  )
$$;

CREATE TABLE public.cms_pages (
  slug text PRIMARY KEY,
  title text NOT NULL,
  template text NOT NULL DEFAULT 'Standard',
  published boolean NOT NULL DEFAULT true,
  archived boolean NOT NULL DEFAULT false,
  protected boolean NOT NULL DEFAULT false,
  last_approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cms_pages TO authenticated;
GRANT ALL ON public.cms_pages TO service_role;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_pages_staff ON public.cms_pages FOR SELECT TO authenticated USING (
  public.has_cms_role(auth.uid(),'editor') OR public.has_cms_role(auth.uid(),'approver') OR public.has_cms_role(auth.uid(),'admin')
);

CREATE TABLE public.cms_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug text NOT NULL REFERENCES public.cms_pages(slug) ON DELETE CASCADE,
  section text NOT NULL,
  sort integer NOT NULL DEFAULT 0,
  field text NOT NULL,
  value_en text NOT NULL DEFAULT '',
  value_fr text NOT NULL DEFAULT '',
  hidden boolean NOT NULL DEFAULT false,
  proposed_en text,
  proposed_fr text,
  proposal_state text NOT NULL DEFAULT 'none',
  proposal_note text NOT NULL DEFAULT '',
  proposed_by uuid,
  proposed_at timestamptz,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  archived boolean NOT NULL DEFAULT false,
  UNIQUE (page_slug, section, field)
);
GRANT SELECT ON public.cms_blocks TO authenticated;
GRANT ALL ON public.cms_blocks TO service_role;
ALTER TABLE public.cms_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_blocks_staff ON public.cms_blocks FOR SELECT TO authenticated USING (
  public.has_cms_role(auth.uid(),'editor') OR public.has_cms_role(auth.uid(),'approver') OR public.has_cms_role(auth.uid(),'admin')
);

CREATE TABLE public.cms_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  actor text NOT NULL DEFAULT '',
  action text NOT NULL,
  page_slug text NOT NULL DEFAULT '',
  field text NOT NULL DEFAULT '',
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cms_audit TO authenticated;
GRANT ALL ON public.cms_audit TO service_role;
ALTER TABLE public.cms_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_audit_admin ON public.cms_audit FOR SELECT TO authenticated USING (public.has_cms_role(auth.uid(),'admin'));
CREATE INDEX cms_audit_created ON public.cms_audit(created_at DESC);

CREATE OR REPLACE FUNCTION public.cms_published_content()
RETURNS TABLE (page_slug text, section text, field text, value_en text, value_fr text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.page_slug, b.section, b.field, b.value_en, b.value_fr
  FROM public.cms_blocks b
  JOIN public.cms_pages p ON p.slug = b.page_slug
  WHERE NOT b.hidden AND NOT b.archived AND p.published AND NOT p.archived
$$;
GRANT EXECUTE ON FUNCTION public.cms_published_content() TO anon, authenticated, service_role;

INSERT INTO public.cms_pages (slug,title,template,protected) VALUES
 ('index','Home','Standard',true),
 ('product','Product','Standard',true),
 ('modules','Modules','Modules',true),
 ('work','Work','Article',false),
 ('trust','Trust','Standard',true),
 ('demo','Demo','Standard',true),
 ('company','Company','Standard',false);

INSERT INTO public.cms_blocks (page_slug,section,sort,field,value_en) VALUES
 ('index','hero',1,'eyebrow','Sovereign document intelligence · Kigali'),
 ('index','hero',2,'heading','The memory exists.'),
 ('index','hero',3,'heading_accent','Nenodoc puts it to work.'),
 ('index','hero',4,'body','Documents become working memory. One intelligence layer over archives and live files. Answers with sources. Approved by people. Hosted in-country.'),
 ('index','hero',5,'cta','See it on your records'),
 ('index','hero',6,'cta_secondary','See a live answer ↓'),
 ('index','layers',1,'body','Digitisation preserved the past. Nenodoc makes past and present answer together.'),
 ('index','changes',1,'eyebrow','What changes'),
 ('index','changes',2,'body','People search folders and inboxes. Mail loses an owner. When someone leaves, the history leaves. Notes are handmade. Files arrive incomplete. Officers reread the same rules.'),
 ('index','modules',1,'eyebrow','Core · Modules · Intelligence'),
 ('index','modules',2,'heading','One core. The work it takes on.'),
 ('index','modules',3,'body','Nenodoc Core · SaaS or self-hosted · archives + born-digital · English & French · API'),
 ('index','practice',1,'eyebrow','Built from practice'),
 ('index','practice',2,'heading','Designed around the realities of institutional records.'),
 ('product','intro',1,'eyebrow','Product · Nenodoc Core'),
 ('product','intro',2,'heading','One intelligence layer.'),
 ('product','intro',3,'body','From the first scan to the final approval, Nenodoc keeps institutional memory connected, cited and accountable.'),
 ('modules','intro',1,'eyebrow','Core · Modules · Intelligence'),
 ('modules','intro',2,'heading','The same core, applied where records drive decisions.'),
 ('modules','intro',3,'body','Choose a workflow. The underlying discipline stays the same: read the record, cite the source, require approval.'),
 ('work','intro',1,'eyebrow','Work · Real institutional data'),
 ('work','intro',2,'heading','We release a case only once it works on real institutional data.'),
 ('work','intro',3,'body','No invented quotes. No anonymous claims. Each case begins with the records and the people accountable for them.'),
 ('trust','intro',1,'eyebrow','Trust · Sovereignty before convenience'),
 ('trust','intro',2,'heading','Official answers have consequences.'),
 ('trust','intro',3,'body','Nenodoc is designed for institutions where provenance, control and accountability are not optional settings.'),
 ('company','intro',1,'eyebrow','Company · Kigali, Rwanda'),
 ('company','intro',2,'heading','Nenodoc is a product of Aegis Consult Ltd.'),
 ('company','intro',3,'body','Fifteen years capturing institutional memory showed what was missing: one layer across past and present.');
