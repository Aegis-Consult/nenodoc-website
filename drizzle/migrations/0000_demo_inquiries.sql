CREATE TABLE public.demo_inquiries (id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), name text NOT NULL, institution text NOT NULL, role text NOT NULL DEFAULT '', email text NOT NULL, interest text NOT NULL, message text NOT NULL DEFAULT '', request_hash text NOT NULL);
GRANT SELECT ON public.demo_inquiries TO authenticated;
GRANT ALL ON public.demo_inquiries TO service_role;
ALTER TABLE public.demo_inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY inquiry_owner_read ON public.demo_inquiries FOR SELECT TO authenticated USING ((auth.jwt()->>'email') = 'yves.kamuronsi@nenodoc.com');
CREATE INDEX inquiries_created ON public.demo_inquiries(created_at DESC);
CREATE FUNCTION public.save_demo_inquiry(p_id uuid,p_name text,p_institution text,p_role text,p_email text,p_interest text,p_message text,p_hash text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
PERFORM pg_advisory_xact_lock(hashtextextended(p_hash,0));
IF EXISTS(SELECT 1 FROM public.demo_inquiries WHERE id=p_id AND request_hash=p_hash) THEN RETURN p_id; END IF;
IF (SELECT count(*) FROM public.demo_inquiries WHERE request_hash=p_hash AND created_at>now()-interval '1 hour')>=3 THEN RAISE EXCEPTION 'rate_limit'; END IF;
INSERT INTO public.demo_inquiries(id,name,institution,role,email,interest,message,request_hash) VALUES(p_id,p_name,p_institution,p_role,p_email,p_interest,p_message,p_hash); RETURN p_id;
END $$;
REVOKE ALL ON FUNCTION public.save_demo_inquiry(uuid,text,text,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_demo_inquiry(uuid,text,text,text,text,text,text,text) TO service_role;