-- Comment photos are bounded raster thumbnails, public only through the
-- existing comments read policy. No change to moderation or write policies.
alter table public.comments
  add column if not exists avatar text
  check (avatar is null or (
    length(avatar) < 40000 and
    avatar ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$'
  ));
