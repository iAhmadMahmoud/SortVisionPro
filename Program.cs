using Microsoft.Extensions.FileProviders;
 
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(policy => policy.AddDefaultPolicy(policyBuilder =>
    policyBuilder.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseCors();

var staticFileProvider = new PhysicalFileProvider(builder.Environment.ContentRootPath);

app.UseDefaultFiles(new DefaultFilesOptions
{
    FileProvider = staticFileProvider,
    DefaultFileNames = { "sorting-visualizer.html" }
});

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = staticFileProvider
});

app.MapGet("/", async context =>
{
    await context.Response.SendFileAsync("sorting-visualizer.html");
});

app.MapGet("/status", () => Results.Ok(new { status = "Sorting server is running" }));

app.Run();
