-- Fictional starter content; use as a template and replace with your own details.
insert into public.profile (id,full_name,headline,bio,email,location,social_links) values
(1,'Jordan Lee','Full-stack developer building thoughtful digital products',
'I build accessible web experiences, from polished interfaces to reliable APIs. I enjoy helping small teams turn complex ideas into useful products.',
'hello@jordanlee.dev','Toronto, Canada',
'{"github":"https://github.com/jordanlee","linkedin":"https://www.linkedin.com/in/jordanlee","website":"https://jordanlee.dev"}'::jsonb)
on conflict(id) do update set full_name=excluded.full_name, headline=excluded.headline,
bio=excluded.bio, email=excluded.email, location=excluded.location, social_links=excluded.social_links;

insert into public.projects (title,slug,summary,description,tech_stack,cover_image_url,live_url,github_url,featured,sort_order,status) values
('Northstar Analytics','northstar-analytics','A clear, fast analytics dashboard for independent online businesses.',
'## Overview\nNorthstar brings sales, subscriptions, and customer activity into one calm workspace.\n\n## Contribution\nI developed the responsive dashboard, reusable chart components, and typed API integration.',
array['Next.js','TypeScript','PostgreSQL','Tailwind CSS'],
'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1400&auto=format&fit=crop',
'https://northstar.example.com','https://github.com/jordanlee/northstar',true,1,'published'),
('Gather Community','gather-community','An events platform that helps local groups bring people together.',
'Gather makes it simple to discover neighborhood events and manage registrations. I built event search, organizer tools, and a mobile-first registration flow.',
array['React','Node.js','Express','Supabase'],
'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1400&auto=format&fit=crop',
'https://gather.example.com','https://github.com/jordanlee/gather',true,2,'published'),
('Focus Notes','focus-notes','A minimal note-taking app designed around keyboard-first workflows.',
'A personal project exploring offline-friendly editing, fast search, and thoughtful keyboard shortcuts.',
array['TypeScript','React','IndexedDB'],null,null,'https://github.com/jordanlee/focus-notes',false,3,'draft')
on conflict(slug) do update set title=excluded.title, summary=excluded.summary, description=excluded.description,
tech_stack=excluded.tech_stack, cover_image_url=excluded.cover_image_url, live_url=excluded.live_url,
github_url=excluded.github_url, featured=excluded.featured, sort_order=excluded.sort_order, status=excluded.status;

insert into public.skills(name,category,level,icon,sort_order) values
('TypeScript','Frontend',5,'SiTypescript',1),('React','Frontend',5,'SiReact',2),
('Next.js','Frontend',4,'SiNextdotjs',3),('Tailwind CSS','Frontend',5,'SiTailwindcss',4),
('Node.js','Backend',4,'SiNodedotjs',5),('PostgreSQL','Backend',4,'SiPostgresql',6),
('Supabase','Tools',4,'SiSupabase',7),('Git','Tools',4,'SiGit',8);

insert into public.experience(company,role,location,start_date,end_date,description,sort_order) values
('Brightside Studio','Senior Frontend Developer','Toronto, Canada','2023-04-01',null,
'Lead frontend delivery for customer-facing products. Improved accessibility, established shared UI patterns, and partnered with design and product on new features.',1),
('Maple Labs','Software Developer','Toronto, Canada','2020-06-01','2023-03-31',
'Built React applications and Node.js services for education and retail clients, focusing on performance and maintainable interfaces.',2);

insert into public.education(institution,degree,start_date,end_date,description) values
('University of Waterloo','Bachelor of Computer Science','2016-09-01','2020-04-30',
'Studied software engineering, databases, human-computer interaction, and distributed systems.');

insert into public.testimonials(name,role,company,quote,avatar_url,visible) values
('Maya Chen','Product Designer','Brightside Studio',
'Jordan brings care to every detail and makes complex frontend work feel straightforward. The team ships better because of it.',
'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=256&h=256&fit=crop&crop=faces',true),
('Alex Rivera','Founder','Gather Community',
'Jordan translated our early ideas into a product people could use right away, and stayed thoughtful about the experience as we grew.',
'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=256&h=256&fit=crop&crop=faces',true);

insert into public.blog_posts(title,slug,excerpt,content,cover_image_url,tags,status,published_at) values
('Building accessible interfaces by default','accessible-interfaces-by-default',
'A few practical habits that make accessibility part of everyday frontend work.',
'# Building accessible interfaces by default\n\nAccessibility works best when it is part of normal development. Start with semantic HTML, keep keyboard use in mind, and test real flows with assistive technology. Clear focus styles, useful labels, and good contrast make products easier for everyone to use.',
'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=1400&auto=format&fit=crop',
array['Accessibility','Frontend','Engineering'],'published','2025-02-12T10:00:00Z'),
('Notes on a calmer dashboard','notes-on-a-calmer-dashboard',
'How hierarchy, restraint, and useful defaults can make data easier to understand.',
'# Notes on a calmer dashboard\n\nA dashboard should help people decide what to do next. Start with the questions users are trying to answer, then give those answers room to breathe. Thoughtful defaults and clear labels often matter more than adding another chart.',
null,array['Product Design','UI'],'draft',null)
on conflict(slug) do update set title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
cover_image_url=excluded.cover_image_url, tags=excluded.tags, status=excluded.status, published_at=excluded.published_at;
