import requests

# 下载玩家飞机图片
player_url = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pixel%20art%20fighter%20jet%20spaceship%20silver%20and%20blue%20with%20red%20details%20flying%20forward%20on%20transparent%20background&image_size=square"
response = requests.get(player_url)
with open("images/player.png", "wb") as f:
    f.write(response.content)
print("Player image downloaded successfully!")

# 下载子弹图片
bullet_url = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pixel%20art%20red%20laser%20bullet%20on%20transparent%20background&image_size=square"
response = requests.get(bullet_url)
with open("images/bullet.png", "wb") as f:
    f.write(response.content)
print("Bullet image downloaded successfully!")

# 下载敌人飞机图片
enemy_url = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pixel%20art%20enemy%20spaceship%20purple%20and%20black%20flying%20downward%20on%20transparent%20background&image_size=square"
response = requests.get(enemy_url)
with open("images/enemy.png", "wb") as f:
    f.write(response.content)
print("Enemy image downloaded successfully!")