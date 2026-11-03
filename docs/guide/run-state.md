# Run state

```csharp
float hp = Api.Health;
float max = Api.MaxHealth;
Api.Heal(10f);
Api.Damage(5f);

int gold = Api.Currency;
Api.AddCurrency(250);
```

The getters read `GameManager` and return `0` only before the game creates the player, during `Load()`.
After that they report live values in the menu as well; `IsRoundRunning` is the check for an active run.

`Heal` and `Damage` call `GameManager.AddHealth` and `GameManager.LoseHealth`, so the game's own rules apply:
healing does nothing at full health and clamps the total to the maximum, damage runs the death handling, and
both fire `Api.Events.HealthChanged` when the value changes. The game flips a negative amount to a positive
one, so `Heal(-5f)` deals 5 damage and `Damage(-5f)` heals 5, exactly like the game's own methods. While the
player does not exist yet both write a log line and do nothing; after startup they call the game methods
without checking `IsRoundRunning`.

`Currency` is rounded to the nearest unit. `AddCurrency` calls `GameManager.AddCurrency`, which also adds to
the run income and shows the floating text. It ignores `IsRoundRunning`, but it needs the HUD, which is built
during the startup menu: a call from `Load()` fails and logs:

```csharp
Api.Events.EnemyKilled += () => Api.AddCurrency(1);
```

## Files

```csharp
string dir = Api.DataDirectory;   // %APPDATA%\Desktop Survivors 98\Modding
string path = Path.Combine(dir, "MyMod", "settings.json");
Directory.CreateDirectory(Path.GetDirectoryName(path)!);
```

The folder is created on first access and lives next to `save.dat`, so it survives game updates. Pick your
own subfolder and your own file format. `DataDirectory` returns `""` and logs when the folder cannot be
created.
