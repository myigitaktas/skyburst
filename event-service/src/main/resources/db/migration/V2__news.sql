-- Headlines from public feeds. The link identifies an article, also across feeds.
CREATE TABLE news_item (
    link         text PRIMARY KEY,
    source       text        NOT NULL,
    title        text        NOT NULL,
    summary      text        NOT NULL,
    published_at timestamptz NOT NULL
);

CREATE INDEX news_item_newest ON news_item (published_at DESC, link);
